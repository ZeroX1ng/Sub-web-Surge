// 订阅转换相关的纯函数：不依赖 Vue 实例，便于单元测试与复用

/**
 * 规范化后端地址，去除首尾空白及末尾多余斜杠
 * @param {string} backend
 * @returns {string}
 */
export function normalizeBackendUrl(backend) {
  if (typeof backend !== 'string') {
    return ''
  }
  return backend.trim().replace(/\/+$/, '')
}

/**
 * 规范化多行订阅链接，统一处理 CRLF/CR/LF、去除空行和首尾空格后以 | 拼接
 * @param {string} raw
 * @returns {string}
 */
export function normalizeSourceSubUrl(raw) {
  if (typeof raw !== 'string') {
    return ''
  }
  return raw
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('|')
}

/**
 * 创建全新的默认表单配置对象
 * @param {Object} [opts]
 * @param {string} [opts.defaultBackend]
 * @returns {Object}
 */
export function createDefaultForm({ defaultBackend = '' } = {}) {
  return {
    sourceSubUrl: '',
    clientType: 'clash',
    customBackend: normalizeBackendUrl(defaultBackend) || 'https://url.v1.mk',
    shortType: 'https://v1.mk/short',
    remoteConfig:
      'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_NoAuto.ini',
    excludeRemarks: '',
    includeRemarks: '',
    filename: '',
    rename: '',
    devid: '',
    interval: '',
    diyua: '',
    emoji: true,
    nodeList: false,
    extraset: false,
    tls13: false,
    udp: false,
    xudp: false,
    tfo: false,
    sort: false,
    expand: true,
    scv: false,
    fdn: false,
    appendType: false,
    insert: false, // 是否插入默认订阅的节点，对应配置项 insert_url
    new_name: true, // 是否使用 Clash 新字段
    tpl: {
      surge: {
        doh: false // dns 查询是否使用 DoH
      },
      clash: {
        doh: false
      },
      singbox: {
        ipv6: false
      }
    }
  }
}

/**
 * 判断输入链接是否为直接订阅转换链接（而非短链接）
 * @param {string} rawUrl
 * @returns {boolean}
 */
export function isDirectSubUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl).trim())
    return parsed.pathname.endsWith('/sub') || parsed.searchParams.has('target')
  } catch (e) {
    return false
  }
}

/**
 * 从订阅转换长链接解析出表单配置
 * @param {string} rawUrl
 * @param {Object} [baseOptions]
 * @returns {Object}
 */
export function parseSubUrl(rawUrl, baseOptions = {}) {
  const url = new URL(String(rawUrl).trim())
  const form = createDefaultForm(baseOptions)
  form.customBackend = normalizeBackendUrl(url.origin)
  const param = new URLSearchParams(url.search)

  const target = param.get('target')
  if (target) {
    if (target === 'surge' && param.get('ver')) {
      form.clientType = `${target}&ver=${param.get('ver')}`
    } else if (target === 'surge') {
      form.clientType = `${target}&ver=4`
    } else {
      form.clientType = target
    }
  }
  if (param.has('url')) {
    form.sourceSubUrl = (param.get('url') || '').split('|').join('\n')
  }
  if (param.has('insert')) {
    form.insert = param.get('insert') === 'true'
  }
  if (param.has('config')) {
    form.remoteConfig = param.get('config') || ''
  }
  if (param.has('exclude')) {
    form.excludeRemarks = param.get('exclude') || ''
  }
  if (param.has('include')) {
    form.includeRemarks = param.get('include') || ''
  }
  if (param.has('filename')) {
    form.filename = param.get('filename') || ''
  }
  if (param.has('rename')) {
    form.rename = param.get('rename') || ''
  }
  if (param.has('interval')) {
    const seconds = Number(param.get('interval'))
    if (Number.isFinite(seconds) && seconds > 0) {
      form.interval = Math.ceil(seconds / 86400)
    }
  }
  if (param.has('dev_id')) {
    form.devid = param.get('dev_id') || ''
  }
  if (param.has('append_type')) {
    form.appendType = param.get('append_type') === 'true'
  }
  if (param.has('tls13')) {
    form.tls13 = param.get('tls13') === 'true'
  }
  if (param.has('xudp')) {
    form.xudp = param.get('xudp') === 'true'
  }
  if (param.has('sort')) {
    form.sort = param.get('sort') === 'true'
  }
  if (param.has('emoji')) {
    form.emoji = param.get('emoji') === 'true'
  }
  if (param.has('list')) {
    form.nodeList = param.get('list') === 'true'
  }
  if (param.has('udp')) {
    form.udp = param.get('udp') === 'true'
  }
  if (param.has('tfo')) {
    form.tfo = param.get('tfo') === 'true'
  }
  if (param.has('expand')) {
    form.expand = param.get('expand') === 'true'
  }
  if (param.has('scv')) {
    form.scv = param.get('scv') === 'true'
  }
  if (param.has('fdn')) {
    form.fdn = param.get('fdn') === 'true'
  }
  if (param.has('surge.doh')) {
    form.tpl.surge.doh = param.get('surge.doh') === 'true'
  }
  if (param.has('clash.doh')) {
    form.tpl.clash.doh = param.get('clash.doh') === 'true'
  }
  if (param.has('new_name')) {
    form.new_name = param.get('new_name') === 'true'
  }
  if (param.has('singbox.ipv6')) {
    form.tpl.singbox.ipv6 = param.get('singbox.ipv6') === '1'
  }
  if (param.has('diyua')) {
    form.diyua = param.get('diyua') || ''
  }

  return form
}

/**
 * 根据表单配置生成订阅转换链接
 * @param {Object} form 表单数据（与组件 data().form 结构一致）
 * @param {Object} [opts]
 * @param {string} [opts.defaultBackend] 未选择后端时使用的默认后端地址
 * @returns {{ok: boolean, url?: string, reason?: string}}
 */
export function buildSubUrl(form, { defaultBackend = '' } = {}) {
  if (!form || !form.clientType) {
    return { ok: false, reason: 'EMPTY' }
  }
  const sourceSub = normalizeSourceSubUrl(form.sourceSubUrl)
  if (!sourceSub) {
    return { ok: false, reason: 'EMPTY' }
  }
  const rawBackend = form.customBackend === '' ? defaultBackend : form.customBackend
  const backend = normalizeBackendUrl(rawBackend)

  let url =
    backend +
    '/sub?target=' +
    form.clientType +
    '&url=' +
    encodeURIComponent(sourceSub) +
    '&insert=' +
    Boolean(form.insert).toString()

  if (form.remoteConfig !== '') {
    url += '&config=' + encodeURIComponent(form.remoteConfig)
  }
  if (form.excludeRemarks !== '') {
    url += '&exclude=' + encodeURIComponent(form.excludeRemarks)
  }
  if (form.includeRemarks !== '') {
    url += '&include=' + encodeURIComponent(form.includeRemarks)
  }
  if (form.filename !== '') {
    url += '&filename=' + encodeURIComponent(form.filename)
  }
  if (form.rename !== '') {
    url += '&rename=' + encodeURIComponent(form.rename)
  }
  if (form.interval !== '' && form.interval !== null && form.interval !== undefined) {
    const days = Number(form.interval)
    if (Number.isFinite(days) && days > 0) {
      url += '&interval=' + encodeURIComponent(days * 86400)
    }
  }
  if (form.devid !== '') {
    url += '&dev_id=' + encodeURIComponent(form.devid)
  }
  if (form.appendType) {
    url += '&append_type=' + Boolean(form.appendType).toString()
  }
  if (form.tls13) {
    url += '&tls13=' + Boolean(form.tls13).toString()
  }
  if (form.sort) {
    url += '&sort=' + Boolean(form.sort).toString()
  }
  url +=
    '&emoji=' +
    Boolean(form.emoji).toString() +
    '&list=' +
    Boolean(form.nodeList).toString() +
    '&xudp=' +
    Boolean(form.xudp).toString() +
    '&udp=' +
    Boolean(form.udp).toString() +
    '&tfo=' +
    Boolean(form.tfo).toString() +
    '&expand=' +
    Boolean(form.expand).toString() +
    '&scv=' +
    Boolean(form.scv).toString() +
    '&fdn=' +
    Boolean(form.fdn).toString()

  if (form.clientType.includes('surge')) {
    if (form.tpl && form.tpl.surge && form.tpl.surge.doh === true) {
      url += '&surge.doh=true'
    }
  }
  if (form.clientType === 'clash') {
    if (form.tpl && form.tpl.clash && form.tpl.clash.doh === true) {
      url += '&clash.doh=true'
    }
    url += '&new_name=' + Boolean(form.new_name).toString()
  }
  if (form.clientType === 'singbox') {
    if (form.tpl && form.tpl.singbox && form.tpl.singbox.ipv6 === true) {
      url += '&singbox.ipv6=1'
    }
  }
  if (form.diyua && form.diyua.trim() !== '') {
    url += '&diyua=' + encodeURIComponent(form.diyua.trim())
  }

  return { ok: true, url }
}

/**
 * 根据表单配置生成 SubConverter 转换接口所需的 FormData
 * @param {Object} form 表单数据（与组件 data().form 结构一致）
 * @returns {FormData}
 */
export function buildSubPostData(form) {
  const data = new FormData()
  const sourceSub = normalizeSourceSubUrl(form.sourceSubUrl)
  const surgeDoh = Boolean(form.tpl && form.tpl.surge && form.tpl.surge.doh)
  const clashDoh = Boolean(form.tpl && form.tpl.clash && form.tpl.clash.doh)

  data.append('target', encodeURIComponent(form.clientType || ''))
  data.append('url', encodeURIComponent(sourceSub))
  data.append('config', encodeURIComponent(form.remoteConfig || ''))
  data.append('exclude', encodeURIComponent(form.excludeRemarks || ''))
  data.append('include', encodeURIComponent(form.includeRemarks || ''))
  data.append('rename', encodeURIComponent(form.rename || ''))
  data.append('tls13', encodeURIComponent(Boolean(form.tls13).toString()))
  data.append('xudp', encodeURIComponent(Boolean(form.xudp).toString()))
  data.append('emoji', encodeURIComponent(Boolean(form.emoji).toString()))
  data.append('list', encodeURIComponent(Boolean(form.nodeList).toString()))
  data.append('udp', encodeURIComponent(Boolean(form.udp).toString()))
  data.append('tfo', encodeURIComponent(Boolean(form.tfo).toString()))
  data.append('expand', encodeURIComponent(Boolean(form.expand).toString()))
  data.append('scv', encodeURIComponent(Boolean(form.scv).toString()))
  data.append('fdn', encodeURIComponent(Boolean(form.fdn).toString()))
  data.append('sdoh', encodeURIComponent(surgeDoh.toString()))
  data.append('cdoh', encodeURIComponent(clashDoh.toString()))
  data.append('newname', encodeURIComponent(Boolean(form.new_name).toString()))
  data.append('diyua', encodeURIComponent(String(form.diyua ?? '')))
  return data
}

/**
 * 校验输入是否为合法的 HTTP/HTTPS 链接
 * @param {string} rawUrl
 * @returns {boolean}
 */
export function isValidHttpUrl(rawUrl) {
  const str = String(rawUrl || '').trim()
  if (!str) {
    return false
  }
  try {
    const parsed = new URL(str)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch (e) {
    return false
  }
}

/**
 * 解析当前生效的订阅链接（存在合法短链且 preferShort 为真时优先返回短链）
 * @param {string} customSubUrl
 * @param {string} customShortSubUrl
 * @param {Object} [opts]
 * @param {boolean} [opts.preferShort=true]
 * @returns {string}
 */
export function resolveActiveSubUrl(customSubUrl, customShortSubUrl, { preferShort = true } = {}) {
  if (preferShort && isValidHttpUrl(customShortSubUrl)) {
    return String(customShortSubUrl).trim()
  }
  return String(customSubUrl || '').trim()
}

/**
 * 将 UTF-8 字符串编码为 URL-safe Base64（兼容 Shadowrocket 订阅导入协议）
 * @param {string} text
 * @returns {string}
 */
export function encodeUrlSafeBase64(text) {
  const str = String(text ?? '')
  let base64 = ''
  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    if (typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(str)
      let binary = ''
      for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i])
      }
      base64 = window.btoa(binary)
    } else {
      base64 = window.btoa(unescape(encodeURIComponent(str)))
    }
  } else if (typeof Buffer !== 'undefined') {
    base64 = Buffer.from(str, 'utf8').toString('base64')
  }
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * 根据客户端类型与订阅链接构造客户端一键导入 URL Scheme
 * @param {string} clientType
 * @param {string} subUrl
 * @param {Object} [opts]
 * @param {string} [opts.name]
 * @returns {{supported: boolean, url: string, label: string}}
 */
export function buildClientImportUrl(clientType, subUrl, { name = '' } = {}) {
  const type = String(clientType || '').trim()
  if (!type || !isValidHttpUrl(subUrl)) {
    return { supported: false, url: '', label: '' }
  }
  const cleanUrl = String(subUrl).trim()
  const cleanName = String(name || '').trim()

  if (type === 'clash' || type === 'clashr') {
    return {
      supported: true,
      label: 'Clash / Mihomo',
      url:
        'clash://install-config?url=' +
        encodeURIComponent(cleanUrl) +
        (cleanName ? '&name=' + encodeURIComponent(cleanName) : '')
    }
  }
  if (type.startsWith('surge')) {
    return {
      supported: true,
      label: 'Surge',
      url: 'surge:///install-config?url=' + encodeURIComponent(cleanUrl)
    }
  }
  if (type === 'singbox') {
    return {
      supported: true,
      label: 'Sing-Box',
      url:
        'sing-box://import-remote-profile?url=' +
        encodeURIComponent(cleanUrl) +
        '#' +
        encodeURIComponent(cleanName || 'Sub-web-Surge')
    }
  }
  if (type === 'shadowrocket') {
    return {
      supported: true,
      label: 'Shadowrocket',
      url:
        'shadowrocket://add/sub://' +
        encodeUrlSafeBase64(cleanUrl) +
        (cleanName ? '?remark=' + encodeURIComponent(cleanName) : '')
    }
  }
  if (type === 'loon') {
    return {
      supported: true,
      label: 'Loon',
      url: 'loon://import?sub=' + encodeURIComponent(cleanUrl)
    }
  }
  if (type === 'surfboard') {
    return {
      supported: true,
      label: 'Surfboard',
      url: 'surfboard:///install-config?url=' + encodeURIComponent(cleanUrl)
    }
  }
  if (type === 'quanx') {
    const resourcePayload = {
      server_remote: [`${cleanUrl}, tag=${cleanName || 'Sub-web-Surge'}`]
    }
    return {
      supported: true,
      label: 'Quantumult X',
      url: 'quantumult-x:///add-resource?remote-resource=' + encodeURIComponent(JSON.stringify(resourcePayload))
    }
  }

  return { supported: false, url: '', label: '' }
}
