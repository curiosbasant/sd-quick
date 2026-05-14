import { defineConfig } from 'wxt'
import vitePluginTailwindCss from '@tailwindcss/vite'
import { tanstackRouter as vitePluginTanstackRouter } from '@tanstack/router-plugin/vite'
import vitePluginReact from '@vitejs/plugin-react'

// See https://wxt.dev/api/config.html
export default defineConfig({
  autoIcons: {
    developmentIndicator: false,
  },
  hooks: {
    'build:manifestGenerated': (wxt, manifest) => {
      if (wxt.config.mode === 'development') {
        manifest.name += ' (DEV)'
        manifest.version_name = '0.0.0-dev'
      }
    },
  },
  imports: {
    dirsScanOptions: {
      // Disable auto-imports for project's files
      fileFilter: () => false,
    },
  },
  manifest: () => ({
    permissions: ['storage'],
    // Get the next release version from `semantic-release`
    version: import.meta.env.EXT_VERSION,
    name: 'ShalaDarpan Quick',
    short_name: 'SD Quick',
    author: { email: 'basantbrpl@gmail.com' },
  }),
  modules: ['@wxt-dev/auto-icons'],
  srcDir: 'src',
  vite: () => ({
    plugins: [
      vitePluginTailwindCss(),
      vitePluginTanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/entrypoints/popup/routes',
        generatedRouteTree: './src/entrypoints/popup/routeTree.gen.ts',
      }),
      vitePluginReact(),
    ],
  }),
  webExt: {
    // prevent auto opening the browser
    disabled: true,
  },
  zip: {
    // Zipped file name
    artifactTemplate: 'sd-quick-v{{version}}-{{browser}}.zip',
    zipSources: false,
  },
})
