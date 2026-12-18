import Vue from 'vue'

function toBase64(text) {
  const str = String(text ?? '')
  if (typeof TextEncoder !== 'undefined') {
    const bytes = new TextEncoder().encode(str)
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i])
    }
    return window.btoa(binary)
  }
  return window.btoa(unescape(encodeURIComponent(str)))
}

function fromBase64(base64) {
  const binary = window.atob(String(base64 ?? ''))
  if (typeof TextDecoder !== 'undefined') {
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    return new TextDecoder().decode(bytes)
  }
  return decodeURIComponent(escape(binary))
}

Vue.prototype.$btoa = toBase64
Vue.prototype.$atob = fromBase64
