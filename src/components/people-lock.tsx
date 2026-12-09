/** The brain's 사람 area behind the `people_password` secret (shown only when one is set).
 *  The token lives only in memory: a reload, the 10-minute timer or 잠그기 locks it again. */
import { useCallback, useEffect, useRef, useState } from 'react'

import { LockGlyph } from '../icons'
import { rt } from '../runtime'
import { S } from '../i18n'
import { errInfo, pad2 } from '../util'

export interface PeopleLockState {
  token: string | null
  left: number
  busy: boolean
  error: string
  unlock: (password: string) => Promise<void>
  lock: () => void
}

export function usePeopleLock(): PeopleLockState {
  const [token, setToken] = useState<string | null>(null)
  const [left, setLeft] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const until = useRef(0)
  const current = useRef<string | null>(null)

  const lock = useCallback(() => {
    const t = current.current
    current.current = null
    until.current = 0
    setToken(null)
    setLeft(0)
    if (t) void rt.rest('/people/lock', { method: 'POST', body: { token: t } }).catch(() => undefined)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (!current.current) return
      const ms = until.current - Date.now()
      if (ms <= 0) lock()
      else setLeft(Math.ceil(ms / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [lock])

  const unlock = useCallback(async (password: string) => {
    if (!password) {
      setError(S.enterPassword)
      return
    }
    setBusy(true)
    try {
      const r = await rt.rest<{ token: string; ttl_s: number }>('/people/unlock', { method: 'POST', body: { password } })
      current.current = r.token
      until.current = Date.now() + r.ttl_s * 1000
      setToken(r.token)
      setLeft(r.ttl_s)
      setError('')
    } catch (e) {
      setError(errInfo(e).message)
    } finally {
      setBusy(false)
    }
  }, [])

  return { token, left, busy, error, unlock, lock }
}

/** Bottom-right of the brain graph: 사람 잠김 (press to type the password) or 사람 열림 with the time left. */
export function PeopleLock({ state }: { state: PeopleLockState }) {
  const [asking, setAsking] = useState(false)
  const input = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (asking) input.current?.focus()
  }, [asking])
  useEffect(() => {
    if (state.token) setAsking(false)
  }, [state.token])

  if (state.token) {
    return (
      <div className="hd-plock">
        <span>{S.peopleOpen(`${Math.floor(state.left / 60)}:${pad2(state.left % 60)}`)}</span>
        <button className="hd-btn" onClick={state.lock} type="button">{S.lock}</button>
      </div>
    )
  }
  if (!asking) {
    return (
      <button className="hd-plock hd-plock__open" onClick={() => setAsking(true)} title={S.peopleLockTitle} type="button">
        <LockGlyph />{S.peopleLocked}
      </button>
    )
  }
  return (
    <form
      className="hd-plock hd-plock--ask"
      onKeyDown={e => e.key === 'Escape' && setAsking(false)}
      onSubmit={e => {
        e.preventDefault()
        const v = input.current?.value ?? ''
        if (input.current) input.current.value = ''
        void state.unlock(v)
      }}
    >
      <div className="hd-lock__field">
        <input aria-label={S.peoplePassword} autoComplete="off" placeholder={S.password} ref={input} type="password" />
        <button className="hd-btn" disabled={state.busy} type="submit">{S.open}</button>
      </div>
      <div className="hd-lock__err" role="alert">{state.error}</div>
    </form>
  )
}
