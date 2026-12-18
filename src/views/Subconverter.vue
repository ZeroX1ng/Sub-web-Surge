<template>
  <div>
    <el-row style="margin-top: 10px">
      <el-col>
        <el-card>
          <div slot="header">
            <svg-icon class="gayhub" icon-class="github" style="float: left" @click="goToProject" />
            <div style="text-align: center; font-size: 15px">订 阅 转 换</div>
          </div>
          <el-container>
            <el-form :model="form" label-width="80px" label-position="left" style="width: 100%">
              <el-form-item label="订阅链接:">
                <el-input
                  v-model="form.sourceSubUrl"
                  type="textarea"
                  rows="3"
                  placeholder="支持各种订阅链接或单节点链接，多个链接每行一个或用 | 分隔"
                />
              </el-form-item>
              <el-form-item label="生成类型:">
                <el-select v-model="form.clientType" style="width: 100%">
                  <el-option v-for="(v, k) in options.clientTypes" :key="k" :label="k" :value="v"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="后端地址:">
                <el-select
                  v-model="form.customBackend"
                  allow-create
                  filterable
                  @change="selectChanged"
                  placeholder="可输入自己的后端"
                  style="width: 100%"
                >
                  <el-option v-for="(v, k) in options.customBackend" :key="k" :label="k" :value="v"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="短链选择:">
                <el-select
                  v-model="form.shortType"
                  allow-create
                  filterable
                  placeholder="可输入其他可用短链API"
                  style="width: 100%"
                >
                  <el-option v-for="(v, k) in options.shortTypes" :key="k" :label="k" :value="v"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="远程配置:">
                <el-select v-model="form.remoteConfig" allow-create filterable placeholder="请选择" style="width: 100%">
                  <el-option-group v-for="group in options.remoteConfig" :key="group.label" :label="group.label">
                    <el-option
                      v-for="item in group.options"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    ></el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <el-form-item label-width="0px">
                <el-collapse>
                  <el-collapse-item>
                    <template slot="title">
                      <el-form-item label="高级功能:" style="width: 100%">
                        <el-button type="limr" style="width: 100%" icon="el-icon-more-outline"
                          >点击显示/隐藏
                        </el-button>
                      </el-form-item>
                    </template>
                    <el-form-item label="自定义UA:">
                      <el-input v-model="form.diyua" placeholder="设置后端获取订阅链接时所用的自定义User-Agent" />
                    </el-form-item>
                    <el-form-item label="包含节点:">
                      <el-input v-model="form.includeRemarks" placeholder="要保留的节点，支持正则" />
                    </el-form-item>
                    <el-form-item label="排除节点:">
                      <el-input v-model="form.excludeRemarks" placeholder="要排除的节点，支持正则" />
                    </el-form-item>
                    <el-form-item label="节点命名:">
                      <el-input v-model="form.rename" placeholder="举例：`a@b``1@2`，|符可用\转义" />
                    </el-form-item>
                    <el-form-item label="远程设备:">
                      <el-input v-model="form.devid" placeholder="用于设置QuantumultX的远程设备ID" />
                    </el-form-item>
                    <el-form-item label="更新间隔:">
                      <el-input v-model="form.interval" placeholder="用于设置托管配置更新间隔，单位为天" />
                    </el-form-item>
                    <el-form-item label="订阅命名:">
                      <el-input
                        v-model="form.filename"
                        placeholder="返回的订阅文件名，可以在支持文件名的客户端中显示出来"
                      />
                    </el-form-item>
                    <el-form-item class="eldiy" label-width="0px">
                      <el-row type="flex">
                        <el-col>
                          <el-checkbox v-model="form.nodeList" label="仅输出节点信息" border></el-checkbox>
                        </el-col>
                        <el-popover placement="bottom" v-model="form.extraset">
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.emoji" label="Emoji"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.insert" label="插入默认节点"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.udp" label="启用 UDP"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.xudp" label="启用 XUDP"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.tfo" label="启用 TFO"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.sort" label="基础节点排序"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.tpl.clash.doh" label="Clash.DoH"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.appendType" label="插入节点类型"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.tpl.surge.doh" label="Surge.DoH"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.tls13" label="开启TLS_1.3"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.expand" label="展开规则全文"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.new_name" label="Clash新字段名"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <el-checkbox v-model="form.scv" label="跳过证书验证"></el-checkbox>
                            </el-col>
                            <el-col :span="12">
                              <el-checkbox v-model="form.fdn" label="过滤不支持节点"></el-checkbox>
                            </el-col>
                          </el-row>
                          <el-row :gutter="10">
                            <el-col :span="12">
                              <div style="margin-left: 35%">
                                <el-checkbox v-model="form.tpl.singbox.ipv6" label="Sing-Box支持IPV6"></el-checkbox>
                              </div>
                            </el-col>
                          </el-row>
                          <el-button slot="reference">更多选项</el-button>
                        </el-popover>
                      </el-row>
                    </el-form-item>
                  </el-collapse-item>
                </el-collapse>
              </el-form-item>
              <div style="margin-top: 30px"></div>
              <el-divider content-position="center">
                <el-button type="zhuti" @click="change">
                  <i id="rijian" class="el-icon-sunny"></i>
                  <i id="yejian" class="el-icon-moon"></i>
                </el-button>
              </el-divider>
              <el-form-item label="定制订阅:">
                <el-input class="copy-content" disabled v-model="customSubUrl">
                  <el-button
                    slot="append"
                    v-clipboard:copy="customSubUrl"
                    v-clipboard:success="onCopy"
                    icon="el-icon-document-copy"
                    >复制
                  </el-button>
                </el-input>
              </el-form-item>
              <el-form-item label="订阅短链:">
                <el-input
                  class="copy-content"
                  v-model="customShortSubUrl"
                  placeholder="输入自定义短链接后缀，点击生成短链接可反复生成"
                >
                  <el-button
                    slot="append"
                    v-clipboard:copy="customShortSubUrl"
                    v-clipboard:success="onCopy"
                    icon="el-icon-document-copy"
                    >复制
                  </el-button>
                </el-input>
              </el-form-item>
              <el-form-item label-width="0px" style="margin-top: 40px; text-align: center">
                <el-button
                  style="width: 120px"
                  type="danger"
                  @click="makeUrl"
                  :disabled="form.sourceSubUrl.trim().length === 0"
                  >生成订阅链接
                </el-button>
                <el-button
                  style="width: 120px"
                  type="danger"
                  @click="makeShortUrl"
                  :loading="loading1"
                  :disabled="customSubUrl.length === 0"
                  >生成短链接
                </el-button>
              </el-form-item>
              <el-form-item label-width="0px" style="text-align: center">
                <div class="action-btn-group">
                  <el-button
                    style="width: 150px"
                    type="success"
                    icon="el-icon-s-promotion"
                    @click="importToClient"
                    :disabled="!clientImportInfo.supported"
                    :title="
                      clientImportInfo.supported
                        ? '优先使用已生成的短链接一键导入'
                        : '请先生成订阅链接，或当前客户端类型不支持一键导入'
                    "
                    >{{ clientImportInfo.supported ? '导入 ' + clientImportInfo.label : '一键导入客户端' }}
                  </el-button>
                  <el-button
                    style="width: 120px"
                    type="warning"
                    icon="el-icon-picture-outline"
                    @click="openQrDialog"
                    :disabled="!activeSubUrl"
                    >订阅二维码
                  </el-button>
                </div>
              </el-form-item>
              <el-form-item label-width="0px" style="text-align: center">
                <el-button
                  style="width: 120px"
                  type="primary"
                  @click="dialogUploadConfigVisible = true"
                  icon="el-icon-upload"
                  :loading="loading2"
                  >自定义配置
                </el-button>
                <el-button style="width: 120px" type="danger" @click="resetConfig" icon="el-icon-refresh"
                  >重置配置
                </el-button>
                <el-button
                  style="width: 120px"
                  type="primary"
                  @click="dialogLoadConfigVisible = true"
                  icon="el-icon-copy-document"
                  :loading="loading3"
                  >从URL解析
                </el-button>
              </el-form-item>
              <el-form-item label-width="0px" style="text-align: center">
                <el-button
                  v-if="hasVideoTutorial"
                  style="width: 250px"
                  type="success"
                  icon="el-icon-video-play"
                  @click="centerDialogVisible = true"
                  >教程与工具
                </el-button>
                <el-button v-else style="width: 250px" type="warning" icon="el-icon-download" @click="toolsDown"
                  >代理工具集合
                </el-button>
              </el-form-item>
            </el-form>
          </el-container>
        </el-card>
      </el-col>
    </el-row>
    <el-dialog
      title="请选择需要观看的视频教程"
      :visible.sync="centerDialogVisible"
      :show-close="false"
      width="40vh"
      top="30vh"
      center
    >
      <div v-if="basicVideo" label-width="0px" style="text-align: center; margin-bottom: 2vh">
        <el-button
          style="width: 200px"
          type="primary"
          icon="el-icon-video-play"
          @click="
            gotoBasicVideo()
            centerDialogVisible = false
          "
          >基础视频教程
        </el-button>
      </div>
      <div v-if="advancedVideo" label-width="0px" style="text-align: center; margin: 2vh 0">
        <el-button
          style="width: 200px"
          type="danger"
          icon="el-icon-video-play"
          @click="
            gotoAdvancedVideo()
            centerDialogVisible = false
          "
          >进阶视频教程
        </el-button>
      </div>
      <div label-width="0px" style="text-align: center; margin: 2vh 0">
        <el-button style="width: 200px" type="warning" icon="el-icon-download" @click="toolsDown"
          >代理工具集合
        </el-button>
      </div>
    </el-dialog>
    <el-dialog
      :visible.sync="dialogUploadConfigVisible"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      width="80%"
    >
      <el-tabs v-model="activeName" type="card">
        <el-tab-pane label="远程配置上传" name="first">
          <el-link type="danger" :href="sampleConfig" style="margin-bottom: 15px" target="_blank" icon="el-icon-info">
            参考案例
          </el-link>
          <el-form label-position="left">
            <el-form-item prop="uploadConfig">
              <el-input
                v-model="uploadConfig"
                type="textarea"
                :autosize="{ minRows: 15, maxRows: 15 }"
                maxlength="50000"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-form>
          <div style="float: right">
            <el-button
              type="primary"
              @click="
                uploadConfig = ''
                dialogUploadConfigVisible = false
              "
              >取 消</el-button
            >
            <el-button type="primary" @click="confirmUploadConfig" :disabled="uploadConfig.length === 0"
              >确 定
            </el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="enableJsScript" label="JS排序节点" name="second">
          <el-link type="success" :href="scriptConfig" style="margin-bottom: 15px" target="_blank" icon="el-icon-info">
            参考案例
          </el-link>
          <el-form label-position="left">
            <el-form-item prop="uploadScript">
              <el-input
                v-model="uploadScript"
                placeholder="本功能暂停使用，如有兴趣，自行去我的GitHub参考sub-web-api项目部署！"
                type="textarea"
                :autosize="{ minRows: 15, maxRows: 15 }"
                maxlength="50000"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-form>
          <div style="float: right">
            <el-button
              type="primary"
              @click="
                uploadScript = ''
                dialogUploadConfigVisible = false
              "
              >取 消</el-button
            >
            <el-button type="primary" @click="confirmUploadScript" :disabled="uploadScript.length === 0"
              >确 定
            </el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="enableJsScript" label="JS筛选节点" name="third">
          <el-link type="warning" :href="filterConfig" style="margin-bottom: 15px" target="_blank" icon="el-icon-info">
            参考案例
          </el-link>
          <el-form label-position="left">
            <el-form-item prop="uploadFilter">
              <el-input
                v-model="uploadFilter"
                placeholder="本功能暂停使用，如有兴趣，自行去我的GitHub参考sub-web-api项目部署！"
                type="textarea"
                :autosize="{ minRows: 15, maxRows: 15 }"
                maxlength="50000"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-form>
          <div style="float: right">
            <el-button
              type="primary"
              @click="
                uploadFilter = ''
                dialogUploadConfigVisible = false
              "
              >取 消</el-button
            >
            <el-button type="primary" @click="confirmUploadScript" :disabled="uploadFilter.length === 0"
              >确 定
            </el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
    <el-dialog
      :visible.sync="dialogLoadConfigVisible"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      width="80%"
    >
      <div slot="title">可以从生成的长/短链接中解析信息,填入页面中去</div>
      <el-form label-position="left">
        <el-form-item prop="uploadConfig">
          <el-input
            v-model="loadConfig"
            type="textarea"
            :autosize="{ minRows: 15, maxRows: 15 }"
            maxlength="5000"
            show-word-limit
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="
            loadConfig = ''
            dialogLoadConfigVisible = false
          "
          >取 消</el-button
        >
        <el-button type="primary" @click="confirmLoadConfig" :disabled="loadConfig.length === 0">确 定 </el-button>
      </div>
    </el-dialog>
    <el-dialog title="订阅二维码" :visible.sync="dialogQrVisible" width="90%" center custom-class="qrcode-dialog">
      <div class="qrcode-wrapper">
        <div v-if="hasValidShortUrl && customSubUrl" class="qrcode-switch">
          <el-button size="mini" :type="qrSourceMode === 'short' ? 'primary' : ''" @click="switchQrMode('short')"
            >短链接（推荐）</el-button
          >
          <el-button size="mini" :type="qrSourceMode === 'long' ? 'primary' : ''" @click="switchQrMode('long')"
            >完整订阅链接</el-button
          >
        </div>
        <img v-if="qrCodeDataUrl" :src="qrCodeDataUrl" alt="订阅二维码" class="qrcode-image" />
        <p v-if="qrError" class="qrcode-error">{{ qrError }}</p>
        <p class="qrcode-tip">手机客户端扫描即可导入（二维码完全在本地浏览器生成）</p>
        <p v-if="qrTargetUrl" class="qrcode-url-preview">{{ qrTargetUrl }}</p>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="copyQrUrl" :disabled="!qrTargetUrl">复制当前链接</el-button>
        <el-button @click="dialogQrVisible = false">关 闭</el-button>
      </div>
    </el-dialog>
    <Announcement />
  </div>
</template>
<script>
import QRCode from 'qrcode'
import Announcement from '@/components/Announcement.vue'
import { options } from '@/config/options'
import {
  advancedVideo,
  basicVideo,
  configScriptBackend,
  configUploadBackend,
  defaultBackend,
  downld,
  enableJsScript,
  filterConfigSample,
  project,
  remoteConfigSample,
  scriptConfigSample,
  shortUrlBackend
} from '@/config/env'
import {
  buildClientImportUrl,
  buildSubPostData,
  buildSubUrl,
  createDefaultForm,
  isDirectSubUrl,
  isValidHttpUrl,
  normalizeBackendUrl,
  parseSubUrl,
  resolveActiveSubUrl
} from '@/utils/subconverter'
export default {
  components: {
    Announcement // 增加：注册组件
  },
  data() {
    return {
      backendVersion: '',
      activeName: 'first',
      centerDialogVisible: false,
      options,
      form: createDefaultForm({ defaultBackend }),
      loading1: false,
      loading2: false,
      loading3: false,
      customSubUrl: '',
      customShortSubUrl: '',
      dialogUploadConfigVisible: false,
      dialogQrVisible: false,
      qrSourceMode: 'short',
      qrCodeDataUrl: '',
      qrError: '',
      loadConfig: '',
      dialogLoadConfigVisible: false,
      uploadFilter: '',
      uploadScript: '',
      uploadConfig: '',
      filterConfig: filterConfigSample,
      scriptConfig: scriptConfigSample,
      sampleConfig: remoteConfigSample,
      basicVideo,
      advancedVideo,
      enableJsScript
    }
  },
  computed: {
    hasValidShortUrl() {
      return isValidHttpUrl(this.customShortSubUrl)
    },
    activeSubUrl() {
      return resolveActiveSubUrl(this.customSubUrl, this.customShortSubUrl, { preferShort: true })
    },
    qrTargetUrl() {
      return resolveActiveSubUrl(this.customSubUrl, this.customShortSubUrl, {
        preferShort: this.qrSourceMode === 'short'
      })
    },
    clientImportInfo() {
      return buildClientImportUrl(this.form.clientType, this.activeSubUrl, { name: this.form.filename })
    },
    hasVideoTutorial() {
      return Boolean(this.basicVideo || this.advancedVideo)
    }
  },
  watch: {
    form: {
      deep: true,
      handler(newValue) {
        if (this.saveTimer) {
          clearTimeout(this.saveTimer)
        }
        this.saveTimer = setTimeout(() => {
          window.localStorage.setItem('subconverter_form_config', JSON.stringify(newValue))
        }, 500) // 延迟 500 毫秒执行，避免高频 I/O 操作
      }
    }
  },
  created() {
    document.title = '在线订阅转换工具'
  },
  mounted() {
    this.loadLocalConfig() // 挂载时第一时间加载本地配置及 URL backend 参数
    this.form.clientType = this.form.clientType || 'clash' // 防止覆盖为空
    this.getBackendVersion()
    this.anhei()
    this.lightMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null
    this.darkMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
    this.themeCallback = (e) => {
      if (e.matches) {
        this.anhei()
      }
    }
    if (this.lightMedia && typeof this.lightMedia.addEventListener === 'function') {
      this.lightMedia.addEventListener('change', this.themeCallback)
    }
    if (this.darkMedia && typeof this.darkMedia.addEventListener === 'function') {
      this.darkMedia.addEventListener('change', this.themeCallback)
    } // 监听系统主题，自动切换
  },
  beforeDestroy() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    if (this.versionAbortController) {
      this.versionAbortController.abort()
    }
    if (this.lightMedia && typeof this.lightMedia.removeEventListener === 'function') {
      this.lightMedia.removeEventListener('change', this.themeCallback)
    }
    if (this.darkMedia && typeof this.darkMedia.removeEventListener === 'function') {
      this.darkMedia.removeEventListener('change', this.themeCallback)
    }
  },
  methods: {
    selectChanged() {
      this.getBackendVersion()
    },
    getUrlParam(key = 'backend') {
      return new URLSearchParams(window.location.search).get(key) || ''
    },
    applyTheme(theme) {
      document.body.classList.remove('light-mode', 'dark-mode')
      document.body.classList.add(theme)
    },
    resetConfig() {
      this.$confirm('确定要清除本地记忆的配置并恢复默认状态吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          window.localStorage.removeItem('subconverter_form_config')
          // 刷新页面重新加载默认 data
          window.location.reload()
        })
        .catch(() => {})
    },
    anhei() {
      const getLocalTheme = window.localStorage.getItem('localTheme')
      const lightMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)')
      const darkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)')

      if (getLocalTheme === 'light-mode' || getLocalTheme === 'dark-mode') {
        this.applyTheme(getLocalTheme)
      } else {
        const currentHour = new Date().getHours()
        let nextTheme = currentHour >= 19 || currentHour < 7 ? 'dark-mode' : 'light-mode'

        if (lightMode && lightMode.matches) {
          nextTheme = 'light-mode'
        }
        if (darkMode && darkMode.matches) {
          nextTheme = 'dark-mode'
        }
        this.applyTheme(nextTheme)
      }
    },
    change() {
      const isLight = document.body.classList.contains('light-mode')
      const newTheme = isLight ? 'dark-mode' : 'light-mode'
      this.applyTheme(newTheme)
      window.localStorage.setItem('localTheme', newTheme)
    },
    onCopy() {
      this.$message.success('已复制')
    },
    goToProject() {
      window.open(project, '_blank', 'noopener,noreferrer')
    },
    gotoBasicVideo() {
      const basicVideoLink = process.env.VUE_APP_BASIC_VIDEO
      if (basicVideoLink) {
        window.open(basicVideoLink, '_blank', 'noopener,noreferrer')
      } else {
        this.$message.warning('基础视频教程链接未配置')
      }
    },
    gotoAdvancedVideo() {
      const advancedVideoLink = process.env.VUE_APP_ADVANCED_VIDEO
      if (advancedVideoLink) {
        window.open(advancedVideoLink, '_blank', 'noopener,noreferrer')
      } else {
        this.$message.warning('进阶视频教程链接未配置')
      }
    },
    toolsDown() {
      window.open(downld, '_blank', 'noopener,noreferrer')
    },
    makeUrl() {
      const result = buildSubUrl(this.form, { defaultBackend })
      if (!result.ok) {
        this.$message.error('订阅链接与客户端为必填项')
        return false
      }
      this.customSubUrl = result.url
      this.$copyText(this.customSubUrl)
      this.$message.success('定制订阅已复制到剪贴板')
    },
    async generateQrCode() {
      const targetUrl = this.qrTargetUrl
      if (!targetUrl) {
        this.qrCodeDataUrl = ''
        this.qrError = '请先生成订阅链接'
        return
      }
      this.qrError = ''
      try {
        const svg = await QRCode.toString(targetUrl, {
          type: 'svg',
          margin: 2,
          width: 240,
          errorCorrectionLevel: targetUrl.length > 300 ? 'L' : 'M',
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        })
        this.qrCodeDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      } catch (error) {
        console.error('生成二维码失败', error)
        this.qrCodeDataUrl = ''
        this.qrError = '二维码生成失败，订阅链接可能过长，建议先生成短链接后再扫码'
      }
    },
    async openQrDialog() {
      if (!this.activeSubUrl) {
        this.$message.warning('请先生成订阅链接')
        return
      }
      this.qrSourceMode = this.hasValidShortUrl ? 'short' : 'long'
      this.dialogQrVisible = true
      await this.generateQrCode()
    },
    async switchQrMode(mode) {
      this.qrSourceMode = mode
      await this.generateQrCode()
    },
    copyQrUrl() {
      if (!this.qrTargetUrl) {
        return
      }
      this.$copyText(this.qrTargetUrl)
      this.$message.success('订阅链接已复制到剪贴板')
    },
    importToClient() {
      if (!this.clientImportInfo.supported) {
        this.$message.warning('请先生成订阅链接，或当前客户端类型暂不支持一键导入')
        return
      }
      window.location.href = this.clientImportInfo.url
      this.$message.success(
        `已尝试唤起 ${this.clientImportInfo.label} 导入订阅（若未自动跳转，请确认已安装对应客户端或改用复制/扫码导入）`
      )
    },
    makeShortUrl() {
      let duan = this.form.shortType === '' ? shortUrlBackend : this.form.shortType
      this.loading1 = true
      let data = new FormData()
      data.append('longUrl', this.$btoa(this.customSubUrl))
      if (this.customShortSubUrl.trim() != '') {
        data.append('shortKey', this.customShortSubUrl.trim().indexOf('http') < 0 ? this.customShortSubUrl.trim() : '')
      }
      this.$axios
        .post(duan, data)
        .then((res) => {
          if (res.data.Code === 1 && res.data.ShortUrl !== '') {
            this.customShortSubUrl = res.data.ShortUrl
            this.$copyText(res.data.ShortUrl)
            this.$message.success('短链接已复制到剪贴板（IOS设备和Safari浏览器不支持自动复制API，需手动点击复制按钮）')
          } else {
            this.$message.error('短链接获取失败：' + res.data.Message)
          }
        })
        .catch((error) => {
          this.$message.error(error.displayMessage || '短链接获取失败')
        })
        .finally(() => {
          this.loading1 = false
        })
    },
    confirmUploadConfig() {
      this.loading2 = true
      let data = new FormData()
      data.append('config', encodeURIComponent(this.uploadConfig))
      this.$axios
        .post(configUploadBackend, data)
        .then((res) => {
          if (res.data.code === 0 && res.data.data !== '') {
            this.$message.success('远程配置上传成功，配置链接已复制到剪贴板')
            this.form.remoteConfig = res.data.data
            this.$copyText(this.form.remoteConfig)
            this.dialogUploadConfigVisible = false
          } else {
            this.$message.error('远程配置上传失败: ' + res.data.msg)
          }
        })
        .catch((error) => {
          this.$message.error(error.displayMessage || '远程配置上传失败')
        })
        .finally(() => {
          this.loading2 = false
        })
    },
    analyzeUrl() {
      if (isDirectSubUrl(this.loadConfig)) {
        return this.loadConfig.trim()
      }
      this.loading3 = true
      return (async () => {
        try {
          let response = await fetch(this.loadConfig.trim(), {
            method: 'GET',
            redirect: 'follow'
          })
          return response.url
        } catch (e) {
          this.$message.error('解析短链接失败，请检查短链接服务端是否配置跨域：' + e)
          return ''
        } finally {
          this.loading3 = false
        }
      })()
    },
    confirmLoadConfig() {
      if (this.loadConfig.trim() === '' || !this.loadConfig.trim().includes('http')) {
        this.$message.error('待解析的订阅链接不合法')
        return false
      }
      ;(async () => {
        const resolvedUrl = await this.analyzeUrl()
        if (!resolvedUrl) {
          return
        }
        try {
          this.form = parseSubUrl(resolvedUrl, { defaultBackend })
        } catch (error) {
          this.$message.error('请输入正确的订阅地址!')
          return
        }
        this.dialogLoadConfigVisible = false
        this.$message.success('长/短链接已成功解析为订阅信息')
      })()
    },
    renderPost() {
      return buildSubPostData(this.form)
    },
    confirmUploadScript() {
      if (this.form.sourceSubUrl.trim() === '') {
        this.$message.error('订阅链接不能为空')
        return false
      }
      this.loading2 = true
      let data = this.renderPost()
      data.append('sortscript', encodeURIComponent(this.uploadScript))
      data.append('filterscript', encodeURIComponent(this.uploadFilter))
      this.$axios
        .post(configScriptBackend, data)
        .then((res) => {
          if (res.data.code === 0 && res.data.data !== '') {
            this.$message.success(
              '自定义JS上传成功，订阅链接已复制到剪贴板（IOS设备和Safari浏览器不支持自动复制API，需手动点击复制按钮）'
            )
            this.customSubUrl = res.data.data
            this.$copyText(res.data.data)
            this.dialogUploadConfigVisible = false
          } else {
            this.$message.error('自定义JS上传失败: ' + res.data.msg)
          }
        })
        .catch((error) => {
          this.$message.error(error.displayMessage || '自定义JS上传失败')
        })
        .finally(() => {
          this.loading2 = false
        })
    },
    getBackendVersion() {
      const backend = normalizeBackendUrl(this.form.customBackend || defaultBackend)
      if (!backend) {
        return
      }
      if (this.versionAbortController) {
        this.versionAbortController.abort()
      }
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      this.versionAbortController = controller

      this.$axios
        .get(backend + '/version', controller ? { signal: controller.signal } : undefined)
        .then((res) => {
          this.backendVersion = res.data.replace(/backend\n$/gm, '')
          this.backendVersion = this.backendVersion.replace('subconverter', 'SubConverter')
          let a = backend.indexOf('api.v1.mk') !== -1 || backend.indexOf('url.v1.mk') !== -1
          let b = backend.indexOf('127.0.0.1') !== -1
          a
            ? this.$message.success(
                `${this.backendVersion}` +
                  '肥羊负载均衡增强版后端，已屏蔽免费节点池（会返回403），额外支持Vless Reality+AnyTLS+TUIC+Mieru订阅转换'
              )
            : b
            ? this.$message.success(`${this.backendVersion}` + '本地局域网自建版后端')
            : this.$message.success(`${this.backendVersion}` + '官方原版后端不支持vless/hysteria订阅转换')
        })
        .catch((error) => {
          if (
            error &&
            (error.code === 'ERR_CANCELED' || error.name === 'CanceledError' || error.name === 'AbortError')
          ) {
            return
          }
          this.$message.error('请求SubConverter版本号返回数据失败，该后端不可用！')
        })
    },
    // 加载本地存储的表单配置，并应用 URL 参数中的 backend
    loadLocalConfig() {
      const localConfig = window.localStorage.getItem('subconverter_form_config')
      if (localConfig) {
        try {
          const parsed = JSON.parse(localConfig)

          Object.keys(parsed).forEach((key) => {
            if (typeof parsed[key] === 'object' && parsed[key] !== null && !Array.isArray(parsed[key])) {
              this.form[key] = { ...this.form[key], ...parsed[key] }
            } else {
              this.form[key] = parsed[key]
            }
          })
          // 针对更深层的 tpl 进行二次兜底
          if (parsed.tpl) {
            this.form.tpl = {
              surge: { ...this.form.tpl.surge, ...(parsed.tpl.surge || {}) },
              clash: { ...this.form.tpl.clash, ...(parsed.tpl.clash || {}) },
              singbox: { ...this.form.tpl.singbox, ...(parsed.tpl.singbox || {}) }
            }
          }
        } catch (e) {
          console.error('解析本地配置失败，已恢复默认值', e)
          window.localStorage.removeItem('subconverter_form_config')
        }
      }

      const urlBackend = normalizeBackendUrl(this.getUrlParam('backend'))
      if (urlBackend !== '') {
        this.form.customBackend = urlBackend
      } else {
        this.form.customBackend = normalizeBackendUrl(this.form.customBackend)
      }
    }
  }
}
</script>
