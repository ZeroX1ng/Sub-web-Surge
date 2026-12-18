import Vue from 'vue'
import { shallowMount } from '@vue/test-utils'
import '@/plugins/base64'
import Subconverter from '@/views/Subconverter.vue'
import {
  buildSubPostData,
  buildSubUrl,
  createDefaultForm,
  isDirectSubUrl,
  normalizeBackendUrl,
  normalizeSourceSubUrl,
  parseSubUrl
} from '@/utils/subconverter'

const defaultForm = {
  ...createDefaultForm(),
  sourceSubUrl: '',
  clientType: '',
  customBackend: '',
  remoteConfig: ''
}

describe('normalizeBackendUrl & normalizeSourceSubUrl', () => {
  it('去除后端末尾多余斜杠与空白', () => {
    expect(normalizeBackendUrl('  https://api.v1.mk///  ')).toBe('https://api.v1.mk')
    expect(normalizeBackendUrl('')).toBe('')
  })

  it('统一处理 CRLF/CR/LF、空行与首尾空格为单个 |', () => {
    expect(normalizeSourceSubUrl('  ss://a \r\n\r\n ss://b \r ss://c \n\n')).toBe('ss://a|ss://b|ss://c')
    expect(normalizeSourceSubUrl(' \r\n \n ')).toBe('')
  })
})

describe('buildSubUrl', () => {
  it('订阅链接为空或纯空白时返回错误', () => {
    expect(buildSubUrl({ ...defaultForm }, { defaultBackend: 'https://url.v1.mk' }).ok).toBe(false)
    expect(
      buildSubUrl(
        { ...defaultForm, sourceSubUrl: ' \r\n ', clientType: 'clash' },
        { defaultBackend: 'https://url.v1.mk' }
      ).ok
    ).toBe(false)
  })

  it('生成基础订阅链接并将 CRLF/空行 规范化为单个 |', () => {
    const form = {
      ...defaultForm,
      sourceSubUrl: 'ss://abc\r\n\r\nss://def\n',
      clientType: 'clash',
      customBackend: 'https://api.v1.mk/'
    }
    const { ok, url } = buildSubUrl(form, { defaultBackend: 'https://url.v1.mk' })
    expect(ok).toBe(true)
    expect(url.startsWith('https://api.v1.mk/sub?target=clash')).toBe(true)
    expect(url).toContain('url=' + encodeURIComponent('ss://abc|ss://def'))
  })

  it('未选择后端时使用默认后端并去除末尾斜杠', () => {
    const form = {
      ...defaultForm,
      sourceSubUrl: 'ss://abc',
      clientType: 'clash'
    }
    const { url } = buildSubUrl(form, { defaultBackend: 'https://url.v1.mk/' })
    expect(url.startsWith('https://url.v1.mk/sub?')).toBe(true)
  })

  it('忽略非法、非数字或非正数的 interval，避免生成 NaN', () => {
    const badForm = {
      ...defaultForm,
      sourceSubUrl: 'ss://abc',
      clientType: 'clash',
      customBackend: 'https://api.v1.mk',
      interval: 'abc'
    }
    expect(buildSubUrl(badForm).url).not.toContain('interval=')
    expect(buildSubUrl({ ...badForm, interval: '0' }).url).not.toContain('interval=')
  })

  it('附加可选参数与 surge/clash/singbox 专属参数', () => {
    const surgeForm = {
      ...defaultForm,
      sourceSubUrl: 'ss://abc',
      clientType: 'surge&ver=4',
      customBackend: 'https://api.v1.mk',
      remoteConfig: 'https://example.com/x.ini',
      excludeRemarks: 'a',
      includeRemarks: 'b',
      filename: 'my',
      rename: 'x@y',
      interval: '7',
      devid: 'd1',
      diyua: 'ua',
      tpl: {
        surge: { doh: true },
        clash: { doh: false },
        singbox: { ipv6: false }
      }
    }
    const surgeUrl = buildSubUrl(surgeForm).url
    expect(surgeUrl).toContain('&config=' + encodeURIComponent('https://example.com/x.ini'))
    expect(surgeUrl).toContain('&exclude=' + encodeURIComponent('a'))
    expect(surgeUrl).toContain('&interval=' + encodeURIComponent(7 * 86400))
    expect(surgeUrl).toContain('&surge.doh=true')
    expect(surgeUrl).toContain('&diyua=ua')

    const clashUrl = buildSubUrl({
      ...surgeForm,
      clientType: 'clash',
      tpl: { surge: { doh: false }, clash: { doh: true }, singbox: { ipv6: false } }
    }).url
    expect(clashUrl).toContain('&clash.doh=true')
    expect(clashUrl).toContain('&new_name=true')

    const singboxUrl = buildSubUrl({
      ...surgeForm,
      clientType: 'singbox',
      tpl: { surge: { doh: false }, clash: { doh: false }, singbox: { ipv6: true } }
    }).url
    expect(singboxUrl).toContain('&singbox.ipv6=1')
  })
})

describe('buildSubPostData', () => {
  it('追加全部表单字段并规范化多行订阅链接', () => {
    const form = {
      ...defaultForm,
      sourceSubUrl: 'ss://abc\r\nss://def',
      clientType: 'clash'
    }
    const data = buildSubPostData(form)
    expect(data.get('target')).toBe('clash')
    expect(data.get('url')).toBe(encodeURIComponent('ss://abc|ss://def'))
    expect(data.get('sdoh')).toBe('false')
    expect(data.get('newname')).toBe('true')
  })
})

describe('parseSubUrl & isDirectSubUrl', () => {
  it('准确识别直接转换链接与短链接', () => {
    expect(isDirectSubUrl('https://api.v1.mk/sub?target=clash&url=ss://a')).toBe(true)
    expect(isDirectSubUrl('https://v1.mk/mytarget')).toBe(false)
    expect(isDirectSubUrl('not a url')).toBe(false)
  })

  it('正确解析 tls13 布尔值、surge 版本、singbox.ipv6 并重置未传字段', () => {
    const parsedFalse = parseSubUrl(
      'https://api.v1.mk/sub?target=surge&url=ss://a|ss://b&tls13=false&interval=604800&diyua=ClashMeta'
    )
    expect(parsedFalse.customBackend).toBe('https://api.v1.mk')
    expect(parsedFalse.clientType).toBe('surge&ver=4')
    expect(parsedFalse.sourceSubUrl).toBe('ss://a\nss://b')
    expect(parsedFalse.tls13).toBe(false)
    expect(parsedFalse.interval).toBe(7)
    expect(parsedFalse.diyua).toBe('ClashMeta')
    expect(parsedFalse.excludeRemarks).toBe('')

    const parsedTrue = parseSubUrl('https://api.v1.mk/sub?target=singbox&ver=4&url=ss://a&tls13=true&singbox.ipv6=1')
    expect(parsedTrue.tls13).toBe(true)
    expect(parsedTrue.tpl.singbox.ipv6).toBe(true)
  })
})

describe('Subconverter.vue smoke test', () => {
  const stubs = [
    'el-row',
    'el-col',
    'el-card',
    'svg-icon',
    'el-container',
    'el-form',
    'el-form-item',
    'el-input',
    'el-select',
    'el-option',
    'el-option-group',
    'el-collapse',
    'el-collapse-item',
    'el-button',
    'el-checkbox',
    'el-popover',
    'el-divider',
    'el-dialog',
    'el-tabs',
    'el-tab-pane',
    'el-link',
    'Announcement'
  ]

  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState({}, '', '/')
  })

  it('在 data() 中声明 centerDialogVisible 且在无 localStorage 时应用 ?backend= 参数', () => {
    window.history.replaceState({}, '', '/?backend=https://custom.example.com/')
    const axiosGet = jest.fn(() => Promise.resolve({ data: 'subconverter v0.9.0' }))
    const wrapper = shallowMount(Subconverter, {
      stubs,
      directives: {
        clipboard: () => {}
      },
      mocks: {
        $axios: { get: axiosGet },
        $message: { success: jest.fn(), warning: jest.fn(), error: jest.fn() },
        $copyText: jest.fn()
      }
    })
    expect(wrapper.vm.centerDialogVisible).toBe(false)
    expect(wrapper.vm.form.customBackend).toBe('https://custom.example.com')
    expect(axiosGet).toHaveBeenCalledWith('https://custom.example.com/version', expect.anything())
    wrapper.destroy()
  })
})

describe('base64 plugin ($btoa / $atob)', () => {
  it('支持 UTF-8 中文、Emoji 与空字符串的 Base64 编解码往返', () => {
    const sample = '订阅转换🚀Sub-web-Surge'
    const encoded = Vue.prototype.$btoa(sample)
    expect(typeof encoded).toBe('string')
    expect(encoded.length).toBeGreaterThan(0)
    expect(Vue.prototype.$atob(encoded)).toBe(sample)
    expect(Vue.prototype.$btoa('')).toBe('')
    expect(Vue.prototype.$atob('')).toBe('')
  })
})
