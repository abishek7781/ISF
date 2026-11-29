import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import zohoLead from './api/zoho-lead'

// Local development uses the same lead handler as the deployed site.
export default defineConfig({
  plugins: [react(), {
    name: 'local-zoho-lead',
    configureServer(server) {
      server.middlewares.use('/api/zoho-lead', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = Buffer.concat(chunks).toString('utf8')
          const reply = {
            setHeader(name: string, value: string) { res.setHeader(name, value) },
            status(code: number) { res.statusCode = code; return reply },
            json(value: unknown) {
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(value))
              return reply
            },
          }
          await zohoLead({ method: req.method, body }, reply)
        } catch {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Unable to process lead request' }))
        }
      })
    },
  }],
  build: {
    // Source maps are useful during development but add a large extra download
    // surface to production audits without affecting users.
    sourcemap: false,
    rollupOptions: {
      output: {
        // vendor code in its own files: they download in parallel and stay cached between deploys
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion'
          if (id.includes('lucide-react')) return 'icons'
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
          return undefined
        },
      },
    },
  },
})
