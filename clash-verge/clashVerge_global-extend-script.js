function main(config, profileName) {
  const infoExclude =
    "(?i)(剩余|已用|重置|到期|过期|官网|网址|套餐|流量|超时|通知|群|地址)";
  const aiExclude =
    "(?i)(香港|hong[\\s-]?kong|(?<![a-z])(hk|hkg)(?![a-z])|剩余|已用|重置|到期|过期|官网|网址|套餐|流量|超时|通知|群|地址)";
  const testUrl = "https://www.gstatic.com/generate_204";

  config["proxy-groups"] = [
    {
      name: "Default",
      type: "url-test",
      "include-all": true,
      "exclude-filter": infoExclude,
      url: testUrl,
      interval: 300,
      tolerance: 50,
      timeout: 3000,
      "max-failed-times": 2,
      lazy: false,
    },
    {
      name: "AI-NonHK",
      type: "url-test",
      "include-all": true,
      "exclude-filter": aiExclude,
      url: testUrl,
      interval: 300,
      tolerance: 50,
      timeout: 3000,
      "max-failed-times": 2,
      lazy: false,
    },
  ];

  const baseUrl =
    "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release";
  const makeProvider = function (name, behavior, interval) {
    return {
      type: "http",
      behavior: behavior,
      format: "yaml",
      url: baseUrl + "/" + name + ".txt",
      path: "./ruleset/" + name + ".yaml",
      interval: interval,
    };
  };

  config["rule-providers"] = {
    reject: makeProvider("reject", "domain", 86400),
    icloud: makeProvider("icloud", "domain", 86400),
    apple: makeProvider("apple", "domain", 86400),
    proxy: makeProvider("proxy", "domain", 86400),
    direct: makeProvider("direct", "domain", 86400),
    private: makeProvider("private", "domain", 86400),
    telegramcidr: makeProvider("telegramcidr", "ipcidr", 86400),
    cncidr: makeProvider("cncidr", "ipcidr", 86400),
    lancidr: makeProvider("lancidr", "ipcidr", 86400),
  };

  const aiRules = [
    // OpenAI ChatGPT
    "DOMAIN-SUFFIX,openai.com,AI-NonHK",
    "DOMAIN-SUFFIX,chatgpt.com,AI-NonHK",
    "DOMAIN-SUFFIX,oaistatic.com,AI-NonHK",
    "DOMAIN-SUFFIX,oaiusercontent.com,AI-NonHK",
    "DOMAIN-SUFFIX,sora.com,AI-NonHK",
    "DOMAIN-SUFFIX,statsig.com,AI-NonHK",
    "DOMAIN-SUFFIX,statsigapi.net,AI-NonHK",
    "DOMAIN-SUFFIX,featuregates.org,AI-NonHK",
    "DOMAIN-SUFFIX,livekit.cloud,AI-NonHK",
    "DOMAIN-SUFFIX,challenges.cloudflare.com,AI-NonHK",
    "DOMAIN-SUFFIX,arkoselabs.com,AI-NonHK",
    // Anthropic Claude
    "DOMAIN-SUFFIX,anthropic.com,AI-NonHK",
    "DOMAIN-SUFFIX,claude.ai,AI-NonHK",
    "DOMAIN-SUFFIX,claude.com,AI-NonHK",
    "DOMAIN-SUFFIX,claudeusercontent.com,AI-NonHK",
    // Google Gemini
    "DOMAIN-SUFFIX,gemini.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,aistudio.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,ai.google.dev,AI-NonHK",
    "DOMAIN-SUFFIX,notebooklm.google,AI-NonHK",
    "DOMAIN-SUFFIX,notebooklm.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,antigravity.google,AI-NonHK",
    "DOMAIN-SUFFIX,antigravity.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,generativelanguage.googleapis.com,AI-NonHK",
    "DOMAIN-SUFFIX,alkalimakersuite-pa.clients6.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,proactivebackend-pa.googleapis.com,AI-NonHK",
    "DOMAIN-SUFFIX,antigravity-pa.googleapis.com,AI-NonHK",
    // Meta Muse
    "DOMAIN-SUFFIX,muse.ai,AI-NonHK",
    "DOMAIN-SUFFIX,meta.ai,AI-NonHK",
    "DOMAIN-SUFFIX,metaaiusercontent.com,AI-NonHK",
  ];

  const dockerRules = [
    "DOMAIN-SUFFIX,docker.io,Default",
    "DOMAIN-SUFFIX,docker.com,Default",
    "DOMAIN-SUFFIX,dockerhub.com,Default",
    "DOMAIN-SUFFIX,dockerstatic.com,Default",
    "DOMAIN-SUFFIX,dseasb33srnrn.cloudfront.net,Default",
    "DOMAIN-KEYWORD,docker-images-prod,Default",
    "DOMAIN-SUFFIX,ghcr.io,Default",
    "DOMAIN-SUFFIX,gcr.io,Default",
    "DOMAIN-SUFFIX,quay.io,Default",
    "DOMAIN-SUFFIX,pkg.dev,Default",
  ];

  config.rules = [
    // -------- 1-Apple and Direct --------
    "RULE-SET,private,DIRECT",
    "RULE-SET,icloud,DIRECT",
    "RULE-SET,apple,DIRECT",
    "RULE-SET,lancidr,DIRECT,no-resolve",
    // -------- 2-AI and Docker --------
    ...aiRules,
    ...dockerRules,
    // -------- 3-Rest --------
    "RULE-SET,reject,REJECT",
    "RULE-SET,proxy,Default",
    "RULE-SET,direct,DIRECT",
    "RULE-SET,telegramcidr,Default,no-resolve",
    "RULE-SET,cncidr,DIRECT,no-resolve",
    "MATCH,Default",
  ];

  config.dns = {
    enable: true,
    "enhanced-mode": "fake-ip",
    "use-hosts": true,
    "cache-algorithm": "arc",
    "proxy-server-nameserver": [
      "https://223.5.5.5/dns-query",
      "https://1.12.12.12/dns-query",
    ],
    nameserver: ["https://223.5.5.5/dns-query", "https://1.12.12.12/dns-query"],
    "fake-ip-filter": [
      "*.lan",
      "*.local",
      "*.localhost",
      "*.test",
      "+.home.arpa",
      "+.apple.com",
      "+.icloud.com",
      "+.mzstatic.com",
      "+.cdn-apple.com",
      "+.stun.*.*",
      "+.stun.*.*.*",
      "+.stun.*.*.*.*",
      "time.*.com",
      "ntp.*.com",
      "+.pool.ntp.org",
      "geosite:cn",
    ],
  };

  config["tcp-concurrent"] = true;
  config.profile = Object.assign({}, config.profile, {
    "store-fake-ip": true,
  });

  return config;
}
