const { withGradleProperties, withAppBuildGradle } = require("expo/config-plugins");

function withAndroidX(config) {
  // Forzar AndroidX y Jetifier en gradle.properties
  config = withGradleProperties(config, (config) => {
    const keysToRemove = [
      "android.useAndroidX",
      "android.enableJetifier",
      "enableJetifier",
    ];
    config.modResults = config.modResults.filter(
      (item) => !(item.type === "property" && keysToRemove.includes(item.key))
    );

    config.modResults.push({
      type: "property",
      key: "android.useAndroidX",
      value: "true",
    });
    config.modResults.push({
      type: "property",
      key: "android.enableJetifier",
      value: "true",
    });

    return config;
  });

  // Excluir la librería vieja directamente en build.gradle
  config = withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes("excludeOldSupportV4")) {
      config.modResults.contents += `
// excludeOldSupportV4
configurations.configureEach {
    exclude group: 'com.android.support', module: 'support-compat'
    exclude group: 'com.android.support', module: 'versionedparcelable'
}
`;
    }
    return config;
  });

  return config;
}

module.exports = withAndroidX;
