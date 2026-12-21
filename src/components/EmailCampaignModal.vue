<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vuestic-ui'
import { sendCampaign } from '../data/pages/users'

export type CampaignRecipient = { id: string; label: string }

const { t } = useI18n()
const { init: notify } = useToast()

const props = defineProps<{
  modelValue: boolean
  recipients: CampaignRecipient[]
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', open: boolean): void
  (event: 'sent'): void
}>()

const subject = ref('')
const message = ref('')
const sending = ref(false)

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      subject.value = ''
      message.value = ''
    }
  },
)

const hide = () => emit('update:modelValue', false)

const onSend = async () => {
  sending.value = true
  try {
    const result = await sendCampaign(
      props.recipients.map((r) => r.id),
      subject.value,
      message.value,
    )
    notify({
      message: t('taifa.misc.users.campaign.sent', {
        sent: result.sent,
        skipped: result.skipped.length,
        failed: result.failed.length,
      }),
      color: result.failed.length ? 'warning' : 'success',
    })
    emit('sent')
    hide()
  } catch (e: any) {
    notify({
      message: e?.response?.data?.detail || t('taifa.misc.users.campaign.failed'),
      color: 'danger',
    })
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <VaModal
    :model-value="modelValue"
    size="small"
    mobile-fullscreen
    close-button
    hide-default-actions
    @update:modelValue="emit('update:modelValue', $event)"
  >
    <h1 class="va-h5 mb-4">{{ t('taifa.misc.users.campaign.title') }}</h1>

    <p class="text-sm va-text-secondary mb-3">
      {{ t('taifa.misc.users.campaign.recipients', { n: recipients.length }) }}
    </p>
    <div class="flex flex-wrap gap-1 mb-4 max-h-24 overflow-y-auto">
      <VaChip v-for="r in recipients" :key="r.id" size="small" color="backgroundElement">
        {{ r.label }}
      </VaChip>
    </div>

    <VaInput
      v-model="subject"
      class="mb-3"
      :label="t('taifa.misc.users.campaign.subject')"
      :placeholder="t('taifa.misc.users.campaign.subjectPlaceholder')"
    />
    <VaTextarea
      v-model="message"
      class="mb-3"
      :label="t('taifa.misc.users.campaign.message')"
      :placeholder="t('taifa.misc.users.campaign.messagePlaceholder')"
      :min-rows="6"
      autosize
    />
    <p class="text-xs va-text-secondary mb-4">
      {{ t('taifa.misc.users.campaign.nameHint') }}
    </p>

    <div class="flex gap-2 justify-end">
      <VaButton preset="secondary" :disabled="sending" @click="hide">
        {{ t('vuestic.cancel') }}
      </VaButton>
      <VaButton
        icon="mso-send"
        :loading="sending"
        :disabled="!subject.trim() || !message.trim() || !recipients.length"
        @click="onSend"
      >
        {{ t('taifa.misc.users.campaign.sendNow') }}
      </VaButton>
    </div>
  </VaModal>
</template>
