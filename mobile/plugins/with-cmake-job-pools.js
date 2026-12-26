const { withGradleProperties, withSettingsGradle } = require('expo/config-plugins')

// AGP invokes Ninja directly (ignoring CMAKE_BUILD_PARALLEL_LEVEL), so heavy C++20 modules spawn 6+
// parallel clang++ processes and can OOM-kill EAS medium workers. Three at a time in each of the two
// Gradle workers fits, as long as @shopify/react-native-skia stays out (package.json, autolinking.exclude).
// CMake job pools bake a hard concurrency cap into build.ninja itself.
// Registered via gradle.beforeProject in settings.gradle so it attaches before expo-root-project
// triggers evaluationDependsOn(':app') and before AGP runs finalizeDsl.
const SNIPPET = `
// @generated with-cmake-job-pools
gradle.beforeProject { proj ->
  def limitCmake = {
    def components = proj.extensions.findByName("androidComponents")
    if (components != null) {
      components.finalizeDsl { ext ->
        if (ext.externalNativeBuild?.cmake?.path != null) {
          ext.defaultConfig.externalNativeBuild.cmake.arguments.addAll([
            "-DCMAKE_JOB_POOLS=compile=3;link=1",
            "-DCMAKE_JOB_POOL_COMPILE=compile",
            "-DCMAKE_JOB_POOL_LINK=link"
          ])
        }
      }
    }
  }
  proj.plugins.withId("com.android.library") { limitCmake() }
  proj.plugins.withId("com.android.application") { limitCmake() }
}
`

module.exports = function withCmakeJobPools(config) {
  config = withSettingsGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes('with-cmake-job-pools')) {
      cfg.modResults.contents += SNIPPET
    }
    return cfg
  })

  config = withGradleProperties(config, (cfg) => {
    const jvmArgs = '-Xmx2560m -XX:MaxMetaspaceSize=512m'
    const existing = cfg.modResults.find(
      (item) => item.type === 'property' && item.key === 'org.gradle.jvmargs'
    )
    if (existing) {
      existing.value = jvmArgs
    } else {
      cfg.modResults.push({ type: 'property', key: 'org.gradle.jvmargs', value: jvmArgs })
    }
    return cfg
  })

  return config
}
