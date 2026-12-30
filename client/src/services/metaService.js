import { apiClient } from '@/services/apiClient'

export const metaService = {
  async getConfig() {
    const res = await apiClient.get('/meta', { auth: false })
    return res.data || null
  },
}
