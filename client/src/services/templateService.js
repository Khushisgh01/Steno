import { apiClient } from '@/services/apiClient'

export const templateService = {
  async listTemplates() {
    const res = await apiClient.get('/templates', { auth: false })
    return res.data?.templates || []
  },

  async getTemplate(id) {
    const res = await apiClient.get(`/templates/${encodeURIComponent(id)}`, { auth: false })
    return res.data?.template || null
  },

  async useTemplate(id, overrides = {}) {
    const res = await apiClient.post(`/templates/${encodeURIComponent(id)}/use`, overrides)
    return res.data?.draft || null
  },
}
