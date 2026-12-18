// 订阅转换工具的静态选项配置（自 Subconverter.vue 抽离，便于维护与单元测试）
export const options = {
  clientTypes: {
    'Clash / Mihomo': 'clash',
    'Surge 4/5': 'surge&ver=4',
    'Sing-Box': 'singbox',
    Shadowrocket: 'shadowrocket',
    Loon: 'loon',
    'Quantumult X': 'quanx',
    Surfboard: 'surfboard',
    '混合订阅（mixed）': 'mixed',
    V2Ray: 'v2ray',
    Trojan: 'trojan',
    自动判断客户端: 'auto',
    'Surge 3': 'surge&ver=3',
    'Surge 2': 'surge&ver=2',
    Quantumult: 'quan',
    'Shadowsocks(SIP002)': 'ss',
    'Shadowsocks Android(SIP008)': 'sssub',
    ShadowsocksD: 'ssd',
    ShadowsocksR: 'ssr',
    ClashR: 'clashr',
    Mellow: 'mellow'
  },
  shortTypes: {
    'v1.mk': 'https://v1.mk/short',
    'd1.mk': 'https://d1.mk/short',
    'suo.yt': 'https://suo.yt/short'
  },
  customBackend: {
    '肥羊增强型后端【vless reality+anytls】': 'https://api.v1.mk',
    '肥羊备用后端【vless reality+anytls】': 'https://url.v1.mk'
  },
  remoteConfig: [
    {
      label: '推荐配置（2026 活跃维护 / 含 AI 分流）',
      options: [
        {
          label: 'ACL4SSR 全分组无测速（默认推荐，含 AI）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_NoAuto.ini'
        },
        {
          label: 'ACL4SSR 全分组去广告（自动测速，含 AI）',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_AdblockPlus.ini'
        },
        {
          label: 'ACL4SSR 精简 AI 专用版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_Ai.ini'
        },
        {
          label: 'ACL4SSR Mannix 全分组增强版（含 AI / 智能国旗）',
          value: 'https://raw.githubusercontent.com/zsokami/ACL4SSR/main/ACL4SSR_Online_Full_Mannix.ini'
        },
        {
          label: 'ACL4SSR Mannix 全分组无 DNS 泄漏版',
          value: 'https://raw.githubusercontent.com/zsokami/ACL4SSR/main/ACL4SSR_Online_Full_Mannix_No_DNS_Leak.ini'
        },
        {
          label: 'ACL4SSR Mannix 精简无 DNS 泄漏版',
          value: 'https://raw.githubusercontent.com/zsokami/ACL4SSR/main/ACL4SSR_Online_Mannix_No_DNS_Leak.ini'
        },
        {
          label: '流媒体与 AI 通用分组（cutethotw）',
          value: 'https://raw.githubusercontent.com/cutethotw/ClashRule/main/GeneralClashRule.ini'
        },
        {
          label: 'ACL4SSR 全分组多模式增强（mphin）',
          value: 'https://raw.githubusercontent.com/mphin/proxy_tools/main/config/ACL4SSR_Online_Full_MultiMode_777.ini'
        },
        {
          label: 'ACL4SSR 全分组多模式 CF 优化版（cmliu）',
          value:
            'https://raw.githubusercontent.com/cmliu/ACL4SSR/main/Clash/config/ACL4SSR_Online_Full_MultiMode_CF.ini'
        },
        {
          label: 'ZJU-Rule 全分组规则（含 AI）',
          value: 'https://raw.githubusercontent.com/SubConv/ZJU-Rule/main/Clash/config/ZJU.ini'
        },
        {
          label: 'LM-Firefly AIO 全分组（含 AI）',
          value: 'https://raw.githubusercontent.com/LM-Firefly/Rules/master/Subconverter-base/AIO.ini'
        },
        {
          label: 'LM-Firefly AIO 无拦截版（含 AI）',
          value: 'https://raw.githubusercontent.com/LM-Firefly/Rules/master/Subconverter-base/AIO-NoReject.ini'
        }
      ]
    },
    {
      label: 'ACL4SSR 官方规则全集',
      options: [
        {
          label: 'ACL_默认版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online.ini'
        },
        {
          label: 'ACL_无测速版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_NoAuto.ini'
        },
        {
          label: 'ACL_去广告版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_AdblockPlus.ini'
        },
        {
          label: 'ACL_多国家版（含 AI）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_MultiCountry.ini'
        },
        {
          label: 'ACL_无Reject版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_NoReject.ini'
        },
        {
          label: 'ACL_精简版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini.ini'
        },
        {
          label: 'ACL_无测速精简版',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_NoAuto.ini'
        },
        {
          label: 'ACL_去广告精简版',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_AdblockPlus.ini'
        },
        {
          label: 'ACL_Fallback精简版',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_Fallback.ini'
        },
        {
          label: 'ACL_多国家精简版',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_MultiCountry.ini'
        },
        {
          label: 'ACL_多模式精简版',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Mini_MultiMode.ini'
        },
        {
          label: 'ACL_全分组版（含 AI）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full.ini'
        },
        {
          label: 'ACL_全分组谷歌版（含 AI）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_Google.ini'
        },
        {
          label: 'ACL_全分组多模式版（含 AI）',
          value:
            'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_MultiMode.ini'
        },
        {
          label: 'ACL_全分组奈飞版（含 AI）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_Netflix.ini'
        },
        {
          label: 'ACL_回国专用版（BackCN）',
          value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_BackCN.ini'
        }
      ]
    },
    {
      label: 'Mihomo / OpenClash 专用（需 SubConverter-Extended）',
      options: [
        {
          label: 'Aethersailor 标准版（自动测速 / 含 AI）',
          value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash.ini'
        },
        {
          label: 'Aethersailor 全分组版（含 AI）',
          value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Full.ini'
        },
        {
          label: 'Aethersailor 精简版（Lite）',
          value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Lite.ini'
        },
        {
          label: 'Aethersailor 极简 GFW 版',
          value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_GFW.ini'
        },
        {
          label: 'Aethersailor 故障转移版（Fallback）',
          value:
            'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Fallback.ini'
        }
      ]
    },
    {
      label: '其他精选与专用规则',
      options: [
        {
          label: 'ACL_全分组 Dream 修改版',
          value: 'https://raw.githubusercontent.com/WC-Dream/ACL4SSR/WD/Clash/config/ACL4SSR_Online_Full_Dream.ini'
        },
        {
          label: 'ACL_精简分组 Dream 修改版',
          value: 'https://raw.githubusercontent.com/WC-Dream/ACL4SSR/WD/Clash/config/ACL4SSR_Mini_Dream.ini'
        },
        {
          label: '梅林 / 通用综合规则（ZHANG，含 AI）',
          value: 'https://raw.githubusercontent.com/flyhigherpi/merlinclash_clash_related/master/Rule_config/ZHANG.ini'
        },
        {
          label: '索尼电视专用（肥羊）',
          value: 'https://raw.githubusercontent.com/youshandefeiyang/webcdn/main/SONY.ini'
        },
        {
          label: '默认（附带 Clash AdGuard DNS）',
          value:
            'https://gist.githubusercontent.com/tindy2013/1fa08640a9088ac8652dbd40c5d2715b/raw/default_with_clash_adg.yml'
        },
        {
          label: 'ConnersHua 神机规则 Outbound',
          value: 'https://gist.githubusercontent.com/tindy2013/1fa08640a9088ac8652dbd40c5d2715b/raw/connershua_new.ini'
        },
        {
          label: 'ConnersHua 神机规则 Inbound（回国专用）',
          value:
            'https://gist.githubusercontent.com/tindy2013/1fa08640a9088ac8652dbd40c5d2715b/raw/connershua_backtocn.ini'
        }
      ]
    }
  ]
}
