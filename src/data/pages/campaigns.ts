import { http } from '../../services/api'

export type CampaignRecipientStatus = 'pending' | 'sent' | 'failed' | 'skipped'

export type CampaignRecipient = {
  id: number
  user_id: number | null
  email: string | null
  name: string
  status: CampaignRecipientStatus
  error: string
  sent_at: string | null
}

export type CampaignCounts = {
  pending: number
  sent: number
  failed: number
  skipped: number
  total: number
}

export type EmailCampaign = {
  id: string
  name: string
  subject: string
  body: string
  created_at: string
  created_by_name: string | null
  counts: CampaignCounts
  recipients: CampaignRecipient[]
}

const normalize = (raw: any): EmailCampaign => ({
  id: String(raw.id),
  name: raw.name || '',
  subject: raw.subject || '',
  body: raw.body || '',
  created_at: raw.created_at || '',
  created_by_name: raw.created_by_name || null,
  counts: {
    pending: raw.counts?.pending || 0,
    sent: raw.counts?.sent || 0,
    failed: raw.counts?.failed || 0,
    skipped: raw.counts?.skipped || 0,
    total: raw.counts?.total || 0,
  },
  recipients: (raw.recipients || []).map((r: any) => ({
    id: r.id,
    user_id: r.user_id ?? null,
    email: r.email ?? null,
    name: r.name || '',
    status: r.status || 'pending',
    error: r.error || '',
    sent_at: r.sent_at || null,
  })),
})

export const listCampaigns = async (): Promise<EmailCampaign[]> => {
  const { data } = await http.get('/campaigns/')
  const items = Array.isArray(data) ? data : data?.results || []
  return items.map(normalize)
}

export const getCampaign = async (id: string): Promise<EmailCampaign> => {
  const { data } = await http.get(`/campaigns/${id}/`)
  return normalize(data)
}

export const createCampaign = async (payload: {
  name: string
  subject: string
  body: string
}): Promise<EmailCampaign> => {
  const { data } = await http.post('/campaigns/', payload)
  return normalize(data)
}

export const updateCampaign = async (
  id: string,
  payload: { name: string; subject: string; body: string },
): Promise<EmailCampaign> => {
  const { data } = await http.patch(`/campaigns/${id}/`, payload)
  return normalize(data)
}

export const deleteCampaign = async (id: string): Promise<void> => {
  await http.delete(`/campaigns/${id}/`)
}

export const addCampaignRecipients = async (
  id: string,
  userIds: string[],
): Promise<{ added: number; already_in_campaign: number }> => {
  const { data } = await http.post(`/campaigns/${id}/recipients/`, { user_ids: userIds })
  return { added: data?.added || 0, already_in_campaign: data?.already_in_campaign || 0 }
}

export const removeCampaignRecipient = async (campaignId: string, recipientId: number): Promise<void> => {
  await http.delete(`/campaigns/${campaignId}/recipients/${recipientId}/`)
}

export const sendCampaignNow = async (id: string): Promise<{ sent: number; failed: string[]; detail?: string }> => {
  const { data } = await http.post(`/campaigns/${id}/send/`)
  return { sent: data?.sent || 0, failed: data?.failed || [], detail: data?.detail }
}
