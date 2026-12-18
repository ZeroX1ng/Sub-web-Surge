import { TextDecoder, TextEncoder } from 'util'
import Vue from 'vue'
import { shallowMount } from '@vue/test-utils'
import '@/plugins/base64'
import Subconverter from '@/views/Subconverter.vue'
import { options } from '@/config/options'
import {
  buildClientImportUrl,
  buildSubPostData,
  buildSubUrl,
  createDefaultForm,
  isDirectSubUrl,
  isValidHttpUrl,
  normalizeBackendUrl,
  normalizeSourceSubUrl,
  parseSubUrl,
  resolveActiveSubUrl
} from '@/utils/subconverter'

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder
}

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
    expect(wrapper.vm.enableJsScript).toBe(false)
    expect(wrapper.vm.hasVideoTutorial).toBe(false)
    expect(wrapper.vm.form.customBackend).toBe('https://custom.example.com')
    expect(axiosGet).toHaveBeenCalledWith('https://custom.example.com/version', expect.anything())
    wrapper.destroy()
  })

  it('生成订阅链接后可离线生成 SVG 二维码 Data URL', async () => {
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
    wrapper.vm.form.sourceSubUrl = 'ss://YWVzLTI1Ni1nY206dGVzdA==@1.2.3.4:8388#HK'
    wrapper.vm.makeUrl()
    expect(wrapper.vm.customSubUrl).toContain('/sub?target=clash')
    await wrapper.vm.openQrDialog()
    expect(wrapper.vm.dialogQrVisible).toBe(true)
    expect(wrapper.vm.qrError).toBe('')
    expect(wrapper.vm.qrCodeDataUrl.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true)
    wrapper.destroy()
  })
})

describe('isValidHttpUrl & resolveActiveSubUrl', () => {
  it('校验 HTTP/HTTPS 链接并在存在合法短链时优先返回短链', () => {
    expect(isValidHttpUrl('https://v1.mk/abc')).toBe(true)
    expect(isValidHttpUrl('http://127.0.0.1:8080/sub')).toBe(true)
    expect(isValidHttpUrl('my-suffix')).toBe(false)
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)

    expect(resolveActiveSubUrl('https://api.v1.mk/sub?a=1', 'my-suffix')).toBe('https://api.v1.mk/sub?a=1')
    expect(resolveActiveSubUrl('https://api.v1.mk/sub?a=1', 'https://v1.mk/short1')).toBe('https://v1.mk/short1')
    expect(resolveActiveSubUrl('https://api.v1.mk/sub?a=1', 'https://v1.mk/short1', { preferShort: false })).toBe(
      'https://api.v1.mk/sub?a=1'
    )
  })
})

describe('buildClientImportUrl', () => {
  const subUrl = 'https://v1.mk/sub123'

  it('为各类主流客户端生成对应的一键导入 URL Scheme', () => {
    const clashRes = buildClientImportUrl('clash', subUrl, { name: 'MySub' })
    expect(clashRes.supported).toBe(true)
    expect(clashRes.url).toBe('clash://install-config?url=' + encodeURIComponent(subUrl) + '&name=MySub')

    const surgeRes = buildClientImportUrl('surge&ver=4', subUrl)
    expect(surgeRes.supported).toBe(true)
    expect(surgeRes.url).toBe('surge:///install-config?url=' + encodeURIComponent(subUrl))

    const singboxRes = buildClientImportUrl('singbox', subUrl, { name: 'SB' })
    expect(singboxRes.supported).toBe(true)
    expect(singboxRes.url).toBe('sing-box://import-remote-profile?url=' + encodeURIComponent(subUrl) + '#SB')

    const srRes = buildClientImportUrl('shadowrocket', subUrl, { name: '小火箭' })
    expect(srRes.supported).toBe(true)
    expect(srRes.url.startsWith('shadowrocket://add/sub://')).toBe(true)
    expect(srRes.url).toContain('?remark=' + encodeURIComponent('小火箭'))

    const loonRes = buildClientImportUrl('loon', subUrl)
    expect(loonRes.supported).toBe(true)
    expect(loonRes.url).toBe('loon://import?sub=' + encodeURIComponent(subUrl))

    const surfboardRes = buildClientImportUrl('surfboard', subUrl)
    expect(surfboardRes.supported).toBe(true)
    expect(surfboardRes.url).toBe('surfboard:///install-config?url=' + encodeURIComponent(subUrl))

    const quanxRes = buildClientImportUrl('quanx', subUrl, { name: 'QX' })
    expect(quanxRes.supported).toBe(true)
    expect(quanxRes.url.startsWith('quantumult-x:///add-resource?remote-resource=')).toBe(true)
  })

  it('对不支持一键导入或无效链接的情况返回 supported=false', () => {
    expect(buildClientImportUrl('v2ray', subUrl).supported).toBe(false)
    expect(buildClientImportUrl('clash', '').supported).toBe(false)
    expect(buildClientImportUrl('clash', 'not-a-url').supported).toBe(false)
  })
})

describe('options.js configuration integrity', () => {
  it('确保所有远程配置、短链与后端均使用 HTTPS 且无重复或已废弃地址', () => {
    const allRemoteUrls = options.remoteConfig.flatMap((group) => group.options.map((item) => item.value))
    expect(allRemoteUrls.length).toBeGreaterThan(20)
    expect(new Set(allRemoteUrls).size).toBe(allRemoteUrls.length)

    const allUrls = [...allRemoteUrls, ...Object.values(options.shortTypes), ...Object.values(options.customBackend)]
    for (const url of allUrls) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url).not.toContain('raw.nameless13.com')
      expect(url).not.toContain('dlj.tf')
      expect(url).not.toContain('sub.cm')
    }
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
