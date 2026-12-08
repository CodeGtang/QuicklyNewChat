import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Draft } from '../types'

const PANE = 'new-chat'
const SERVER = 'ccd_session'

const empty: Draft = { text: '', place: 'here', model: '', status: '' }
const draft = atom({ plugin: 'quickly-new-chat', key: 'draft' } as const, empty, {
  shape: 'draft-1',
})

const MODELS = [
  { value: '', label: '預設（同目前）' },
  { value: 'claude-opus-5-5', label: 'Opus 5.5' },
  { value: 'claude-sonnet-5-5', label: 'Sonnet 5.5' },
  { value: 'claude-haiku-5-5', label: 'Haiku 5.5' },
  { value: 'claude-fable-5-2', label: 'Fable 5.2' },
]

type Place = { value: string; label: string; args: Record<string, unknown> }

const HERE: Place = { value: 'here', label: '目前資料夾', args: {} }

const short = (path: string) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path

// list_start_targets answers a line of prose, then one line of JSON.
const parsePlaces = (raw: string): Place[] => {
  const line = raw.split('\n').find(one => one.trim().startsWith('{'))
  if (line === undefined) return [HERE]
  let data: any
  try {
    data = JSON.parse(line)
  } catch {
    return [HERE]
  }
  const places: Place[] = [HERE]
  for (const p of data.presets ?? []) {
    places.push({ value: `preset:${p.name}`, label: `環境：${p.name}`, args: { preset: p.name } })
  }
  for (const f of data.thisComputer?.recentFolders ?? []) {
    places.push({ value: `cwd:${f}`, label: `資料夾：${short(f)}`, args: { cwd: f } })
  }
  for (const s of data.ssh ?? []) {
    const host = s.host ?? s.name
    if (host) places.push({ value: `ssh:${host}`, label: `SSH：${host}`, args: { target: 'ssh', host } })
  }
  for (const c of data.cloud?.environments ?? []) {
    if (c.hosted === false || c.fitsRepository === false) continue
    const name = c.name ?? c.id
    places.push({ value: `cloud:${name}`, label: `雲端：${name}`, args: { target: 'cloud', environment: name } })
  }
  if (data.cloud?.available !== false && (data.cloud?.environments ?? []).length === 0) {
    places.push({ value: 'cloud', label: '雲端（預設環境）', args: { target: 'cloud' } })
  }
  return places
}

const textOf = (result: { content?: readonly unknown[] }) =>
  (result.content ?? [])
    .map(block => (block as { text?: string }).text ?? '')
    .join('\n')

let places: Place[] = [HERE]

async function openPane($: EngineInterface, text: string) {
  try {
    places = parsePlaces(textOf(await $.mcp.call(SERVER, 'list_start_targets', {})))
  } catch {
    places = [HERE]
  }
  await update($, draft, d => ({ ...d, text, status: '' }))
  await $.ui.open({ id: PANE, title: '開新對話', focus: true })
}

function setDraft($: EngineInterface, patch: Partial<Draft>) {
  void update($, draft, old => ({ ...old, ...patch }))
}

// Starts the session; resolves to an error to show, or undefined when it opened.
async function launch(
  $: EngineInterface,
  text: string,
  placeArgs: Record<string, unknown>,
  model: string,
): Promise<string | undefined> {
  const args: Record<string, unknown> = {
    initiation: 'user_asked',
    context: 'fresh',
    title: (text.trim().split('\n')[0] ?? '').slice(0, 55),
    prompt: text,
    background:
      'The user selected this text in another conversation, right-clicked it and chose to open a new conversation with it. Treat the prompt as their first message.',
    ...placeArgs,
  }
  if (placeArgs.target === undefined && model !== '') args.model = model
  try {
    const result = await $.mcp.call(SERVER, 'start_session', args)
    const said = textOf(result)
    if (result.isError) return said.slice(0, 200)
    // A started session nests under this one; move it to the top level so
    // chats opened one from another do not pile up as a tree.
    const id = /local_[0-9a-f-]{36}/.exec(said)?.[0]
    if (id !== undefined) {
      try {
        await $.mcp.call('ccd_session_mgmt', 'detach_session', { session_id: id })
      } catch {
        // Left nested: the chat still opened.
      }
    }
    $.ui.toast('已開啟新對話')
    return undefined
  } catch (err) {
    return String(err).slice(0, 200)
  }
}

// Same folder and model as this conversation, no pane.
async function quickStart($: EngineInterface, text: string) {
  $.ui.toast('開新對話中…')
  const failed = await launch($, text, {}, '')
  if (failed !== undefined) $.ui.toast(`開新對話失敗：${failed}`)
}

async function startChat($: EngineInterface) {
  const now = await read($, draft)
  if (now.text.trim() === '') {
    setDraft($, { status: '沒有內容可送出。' })
    return
  }
  const place = places.find(p => p.value === now.place) ?? HERE
  setDraft($, { status: '開啟中…' })
  const failed = await launch($, now.text, place.args, now.model)
  setDraft($, failed === undefined ? { status: '已開啟新對話。', text: '' } : { status: `失敗：${failed}` })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'new-chat',
      description: '開啟「開新對話」面板（選環境與模型）',
    })
    return next(e)
  })

  on('command.run', { command: 'new-chat' }, async $ => {
    const d = await read($, draft)
    await openPane($, d.text)
    return { text: '已開啟「開新對話」面板。' }
  })

  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    // Shown on every right-click in the transcript; with no selection the pane
    // opens empty for the person to paste into.
    const selected = (e.props.selection?.text ?? e.props.code?.text ?? '').trim()
    const { Box, Button, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {selected !== '' && (
          <Button key="new-chat-quick" label="開新對話" onPress={() => void quickStart($, selected)}>
            <Text dimColor>用目前對話的資料夾與模型，直接開啟</Text>
          </Button>
        )}
        <Button key="new-chat" label="開新對話（設定…）" onPress={() => void openPane($, selected)}>
          <Text dimColor>{selected === '' ? '未選取文字：開啟空白面板' : '先選環境與模型'}</Text>
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Input, Select, Button } = $.ui.resolve(e)
    const d = await read($, draft)
    const placeOptions = places.map(p => ({ value: p.value, label: p.label }))
    const placeValue = places.some(p => p.value === d.place) ? d.place : HERE.value

    return (
      <Box flexDirection="column" gap={1}>
        <Input
          key="text"
          label="內容"
          rows={6}
          value={d.text}
          onInput={value => setDraft($, { text: value })}
          onSubmit={() => void startChat($)}
          submitLabel="開新對話"
        />
        <Select
          key="place"
          label="環境"
          options={placeOptions}
          value={placeValue}
          onSelect={value => setDraft($, { place: value })}
        />
        <Select
          key="model"
          label="模型"
          options={MODELS}
          value={d.model}
          onSelect={value => setDraft($, { model: value })}
        />
        <Button key="start" onPress={() => void startChat($)}>
          開新對話
        </Button>
        {d.status !== '' && <Text dimColor>{d.status}</Text>}
        <Text dimColor>雲端與 SSH 會用該處的預設模型；模型不可高於目前對話的模型。</Text>
      </Box>
    )
  })
}
