import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PeopleLock, usePeopleLock } from './components/people-lock'
import { Reader } from './components/reader'
import { setRuntime } from './runtime'

function runtime() {
  const calls: { path: string; body?: unknown }[] = []
  setRuntime({
    rest: (async (path: string, opts?: { body?: unknown }) => {
      calls.push({ path, body: opts?.body })
      if (path === '/people/unlock') {
        if ((opts?.body as { password: string }).password !== 'right') throw new Error('{"detail":{"code":"wrong_password","message":"비밀번호가 맞지 않습니다."}}')
        return { token: 'tok', ttl_s: 600 }
      }
      if (path === '/people/lock') return { locked: true }
      if (path === '/note/read') return { title: 'A', text: '# A\nsecret', hash: 'h', label: 'brain', fm: { present: false, raw: '', entries: [], error: null } }
      throw new Error('?')
    }) as never
  })
  return calls
}

function Harness() {
  const s = usePeopleLock()
  return (
    <>
      <PeopleLock state={s} />
      <output data-testid="token">{s.token ?? ''}</output>
    </>
  )
}

describe('people lock', () => {
  it('asks for the people password, shows the time left, and locks again', async () => {
    const calls = runtime()
    render(<Harness />)
    fireEvent.click(screen.getByText('People locked'))
    const input = screen.getByLabelText('People area password') as HTMLInputElement
    input.value = 'wrong'
    await act(async () => { fireEvent.submit(input.form!) })
    expect(screen.getByRole('alert').textContent).toBe('비밀번호가 맞지 않습니다.')
    input.value = 'right'
    await act(async () => { fireEvent.submit(input.form!) })
    expect(screen.getByTestId('token').textContent).toBe('tok')
    expect(screen.getByText('People open · locks in 10:00')).toBeTruthy()
    await act(async () => { fireEvent.click(screen.getByText('Lock')) })
    expect(screen.getByTestId('token').textContent).toBe('')
    expect(calls.at(-1)).toEqual({ path: '/people/lock', body: { token: 'tok' } })
  })

  it('reads a people page with POST and the token, never in the URL', async () => {
    const calls = runtime()
    render(<Reader note={{ view: 'brain', id: 'people/a', slot: 'people' }} onClose={() => undefined} onFollow={() => undefined} unlock="tok" />)
    await screen.findByText(/secret/)
    expect(calls).toEqual([{ path: '/note/read', body: { view: 'brain', id: 'people/a', token: 'tok' } }])
  })
})
