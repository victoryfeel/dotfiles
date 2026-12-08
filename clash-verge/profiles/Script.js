function main(config) {
  // 自动识别当前激活订阅的主策略组名称（兼容任何新机场）
  const mainGroup =
    config["proxy-groups"] && config["proxy-groups"][0]
      ? config["proxy-groups"][0].name
      : "DIRECT";

  // 1. 动态过滤掉香港节点及机场信息节点
  const excludePattern = /香港|HK|HongKong|Hong Kong|剩余|重置|到期|官网|套餐/i;
  const nonHkProxies = (config.proxies || [])
    .map((proxy) => proxy.name)
    .filter((name) => !excludePattern.test(name));

  // 2. 新建「AI-NonHK」策略组
  config["proxy-groups"] = config["proxy-groups"] || [];
  config["proxy-groups"].unshift({
    name: "AI-NonHK",
    type: "url-test",
    proxies: nonHkProxies.length > 0 ? nonHkProxies : [mainGroup],
    url: "https://www.gstatic.com/generate_204",
    interval: 300,
    tolerance: 100,
  });

  // 3. AI 服务专属规则
  const aiRules = [
    // OpenAI / ChatGPT
    "DOMAIN-SUFFIX,openai.com,AI-NonHK",
    "DOMAIN-SUFFIX,chatgpt.com,AI-NonHK",
    "DOMAIN-SUFFIX,chat.com,AI-NonHK",
    "DOMAIN-SUFFIX,sora.com,AI-NonHK",
    "DOMAIN-SUFFIX,oaistatic.com,AI-NonHK",
    "DOMAIN-SUFFIX,oaiusercontent.com,AI-NonHK",
    "DOMAIN-SUFFIX,statsig.com,AI-NonHK",
    "DOMAIN-SUFFIX,statsigapi.net,AI-NonHK",
    "DOMAIN-SUFFIX,featuregates.org,AI-NonHK",
    "DOMAIN-SUFFIX,livekit.cloud,AI-NonHK",
    "DOMAIN-SUFFIX,challenges.cloudflare.com,AI-NonHK",
    // Anthropic / Claude
    "DOMAIN-SUFFIX,anthropic.com,AI-NonHK",
    "DOMAIN-SUFFIX,claude.ai,AI-NonHK",
    "DOMAIN-SUFFIX,claude.com,AI-NonHK",
    "DOMAIN-SUFFIX,claudeusercontent.com,AI-NonHK",
    "DOMAIN-SUFFIX,intercom.io,AI-NonHK",
    "DOMAIN-SUFFIX,intercomcdn.com,AI-NonHK",
    // Google / Antigravity / Gemini
    "DOMAIN-SUFFIX,antigravity.google,AI-NonHK",
    "DOMAIN-SUFFIX,antigravity.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,googleapis.com,AI-NonHK",
    "DOMAIN-SUFFIX,accounts.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,gemini.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,aistudio.google.com,AI-NonHK",
    "DOMAIN-SUFFIX,clients6.google.com,AI-NonHK",
  ];

  // 4. 自动将白名单规则里的默认出口替换为当前新机场的主策略组
  const adaptedRules = (config.rules || []).map((rule) =>
    rule.replace(/翻墙机场 GFWAirPort/g, mainGroup),
  );

  config.rules = [...aiRules, ...adaptedRules];
  return config;
}
