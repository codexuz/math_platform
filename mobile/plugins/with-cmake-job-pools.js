const { withGradleProperties, withProjectBuildGradle } = require('expo/config-plugins')

// AGP invokes Ninja directly (ignoring CMAKE_BUILD_PARALLEL_LEVEL), so heavy C++20 modules like
// @shopify/react-native-skia spawn 6+ parallel clang++ processes and OOM-kill EAS medium workers.
// CMake job pools bake a hard concurrency cap into build.ninja itself.
const SNIPPET = `
// @generated with-cmake-job-pools
subprojects { sub ->
  def limitCmake = {
    def components = sub.extensions.findByName("androidComponents")
    if (components != null) {
      components.finalizeDsl { ext ->
        if (ext.externalNativeBuild?.cmake?.path != null) {
          ext.defaultConfig.externalNativeBuild.cmake.arguments.addAll([
            "-DCMAKE_JOB_POOLS=compile=1;link=1",
            "-DCMAKE_JOB_POOL_COMPILE=compile",
            "-DCMAKE_JOB_POOL_LINK=link"
          ])
        }
      }
    }
  }
  sub.plugins.withId("com.android.library") { limitCmake() }
  sub.plugins.withId("com.android.application") { limitCmake() }
}
`

module.exports = function withCmakeJobPools(config) {
  config = withProjectBuildGradle(config, (cfg) => {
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
