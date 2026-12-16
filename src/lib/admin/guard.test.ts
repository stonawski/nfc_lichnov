import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The guard as pages and server actions use it, with the Supabase client and Next's redirect
 * replaced: who gets in, who is sent to the login page and with which notice.
 */

type FakeUser = { id: string; email: string } | null
const auth = vi.hoisted(() => ({
  user: null as FakeUser,
  userError: null as { name: string; status: number } | null,
  canEdit: null as unknown,
  rpcError: null as { message: string } | null,
  rpcCalls: 0,
}))

vi.mock('server-only', () => ({}))
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`)
  },
}))
vi.mock('@/lib/supabase/server', () => ({
  createAuthClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: auth.user }, error: auth.userError }),
    },
    rpc: async (name: string) => {
      expect(name).toBe('can_edit_content')
      auth.rpcCalls += 1
      return { data: auth.canEdit, error: auth.rpcError }
    },
  }),
}))

const { editorForAction, requireEditor } = await import('@/lib/admin/guard')

beforeEach(() => {
  auth.user = null
  auth.userError = null
  auth.canEdit = null
  auth.rpcError = null
  auth.rpcCalls = 0
})

describe('requireEditor', () => {
  it('returns the editor when the session is valid and can_edit_content() is true', async () => {
    auth.user = { id: 'u1', email: 'editor@example.com' }
    auth.canEdit = true
    const editor = await requireEditor('/admin/clanky')
    expect(editor.userId).toBe('u1')
    expect(editor.email).toBe('editor@example.com')
  })

  it('sends visitors without a session to the login page, remembering the page', async () => {
    auth.userError = { name: 'AuthSessionMissingError', status: 400 }
    await expect(requireEditor('/admin/clanky')).rejects.toThrow(
      'REDIRECT /admin/prihlaseni?zpet=%2Fadmin%2Fclanky',
    )
    // No session, no permission query.
    expect(auth.rpcCalls).toBe(0)
  })

  it('sends signed-in users without the permission to the login page with a notice', async () => {
    auth.user = { id: 'u2', email: 'fan@example.com' }
    auth.canEdit = false
    await expect(requireEditor()).rejects.toThrow('REDIRECT /admin/prihlaseni?stav=opravneni')
  })

  it('fails closed when the permission check errors', async () => {
    auth.user = { id: 'u1', email: 'editor@example.com' }
    auth.canEdit = true
    auth.rpcError = { message: 'connection reset' }
    await expect(requireEditor()).rejects.toThrow('Oprávnění se nepodařilo ověřit.')
  })

  it('fails closed when the auth server cannot be reached', async () => {
    auth.userError = { name: 'AuthRetryableFetchError', status: 0 }
    await expect(requireEditor()).rejects.toThrow('Oprávnění se nepodařilo ověřit.')
  })
})

describe('editorForAction', () => {
  it('returns the editor or null, never redirects', async () => {
    auth.user = { id: 'u1', email: 'editor@example.com' }
    auth.canEdit = true
    expect((await editorForAction())?.userId).toBe('u1')

    auth.canEdit = false
    expect(await editorForAction()).toBeNull()

    auth.user = null
    expect(await editorForAction()).toBeNull()
  })
})
