import { defineConfig } from 'wxt'
import vitePluginTailwindCss from '@tailwindcss/vite'
import { tanstackRouter as vitePluginTanstackRouter } from '@tanstack/router-plugin/vite'
import vitePluginReact from '@vitejs/plugin-react'

// See https://wxt.dev/api/config.html
export default defineConfig({
  autoIcons: {
    developmentIndicator: false,
  },
  imports: {
    dirsScanOptions: {
      // Disable auto-imports for project's files
      fileFilter: () => false,
    },
  },
  manifest({ mode }) {
    const manifest = {
      permissions: ['activeTab', 'storage'],
      // Get the next release version from `semantic-release`
      version_name: import.meta.env.EXT_VERSION ?? '0.0.0',
      name: 'ShalaDarpan Quick',
      short_name: 'SD Quick',
      author: { email: 'basantbrpl@gmail.com' },
    }
    if (mode === 'development') {
      manifest.name += ' (DEV)'
      manifest.short_name += ' (Dev)'
      manifest.version_name += '-dev'
    }
    return manifest
  },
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
  zip: {
    // Zipped file name
    artifactTemplate: 'sd-quick-v{{versionName}}{{modeSuffix}}-{{browser}}.zip',
    zipSources: false,
  },
})
