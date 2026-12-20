<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import UsersTable from './widgets/UsersTable.vue'
import EditUserForm from './widgets/EditUserForm.vue'
import { User } from './types'
import { useUsers } from './composables/useUsers'
import { useModal, useToast } from 'vuestic-ui'
import { useProjects } from '../projects/composables/useProjects'
import { sendCampaign } from '../../data/pages/users'

const { t } = useI18n()

const doShowEditUserModal = ref(false)

const { users, isLoading, filters, sorting, pagination, error, ...usersApi } = useUsers()
const { projects } = useProjects()

const userToEdit = ref<User | null>(null)

const showEditUserModal = (user: User) => {
  userToEdit.value = user
  doShowEditUserModal.value = true
}

const showAddUserModal = () => {
  userToEdit.value = null
  doShowEditUserModal.value = true
}

const { init: notify } = useToast()

watchEffect(() => {
  if (error.value) {
    notify({
      message: error.value.message,
      color: 'danger',
    })
  }
})

const onUserSaved = async (user: User) => {
  if (user.avatar.startsWith('blob:')) {
    const blob = await fetch(user.avatar).then((r) => r.blob())
    const { publicUrl } = await usersApi.uploadAvatar(blob)
    user.avatar = publicUrl
  }

  if (userToEdit.value) {
    await usersApi.update(user)
    if (!error.value) {
      notify({
        message: t('taifa.misc.users.userUpdated', { name: user.fullname }),
        color: 'success',
      })
    }
  } else {
    await usersApi.add(user)

    if (!error.value) {
      notify({
        message: t('taifa.misc.users.userCreated', { name: user.fullname }),
        color: 'success',
      })
    }
  }
}

const onUserDelete = async (user: User) => {
  await usersApi.remove(user)
  notify({
    message: t('taifa.misc.users.userDeleted', { name: user.fullname }),
    color: 'success',
  })
}

const editFormRef = ref()

// ── Email campaign ────────────────────────────────────────────
const selectedUsers = ref<User[]>([])
const doShowCampaignModal = ref(false)
const campaignSubject = ref('')
const campaignMessage = ref('')
const campaignSending = ref(false)

const openCampaignModal = () => {
  campaignSubject.value = ''
  campaignMessage.value = ''
  doShowCampaignModal.value = true
}

const onSendCampaign = async (hide: () => unknown) => {
  campaignSending.value = true
  try {
    const result = await sendCampaign(
      selectedUsers.value.map((u) => u.id),
      campaignSubject.value,
      campaignMessage.value,
    )
    notify({
      message: t('taifa.misc.users.campaign.sent', {
        sent: result.sent,
        skipped: result.skipped.length,
        failed: result.failed.length,
      }),
      color: result.failed.length ? 'warning' : 'success',
    })
    selectedUsers.value = []
    hide()
  } catch (e: any) {
    notify({
      message: e?.response?.data?.detail || t('taifa.misc.users.campaign.failed'),
      color: 'danger',
    })
  } finally {
    campaignSending.value = false
  }
}

const { confirm } = useModal()

const beforeEditFormModalClose = async (hide: () => unknown) => {
  if (editFormRef.value.isFormHasUnsavedChanges) {
    const agreed = await confirm({
      maxWidth: '380px',
      message: t('taifa.misc.users.unsavedChanges'),
      size: 'small',
    })
    if (agreed) {
      hide()
    }
  } else {
    hide()
  }
}
</script>

<template>
  <h1 class="page-title">{{ t('menu.users') }}</h1>

  <VaCard>
    <VaCardContent>
      <div class="flex flex-col md:flex-row gap-2 mb-2 justify-between">
        <div class="flex flex-col md:flex-row gap-2 justify-start">
          <VaButtonToggle
            v-model="filters.isActive"
            color="background-element"
            border-color="background-element"
            :options="[
              { label: t('taifa.misc.users.active'), value: true },
              { label: t('taifa.misc.users.inactive'), value: false },
            ]"
          />
          <VaInput v-model="filters.search" :placeholder="t('taifa.misc.common.search')">
            <template #prependInner>
              <VaIcon name="search" color="secondary" size="small" />
            </template>
          </VaInput>
        </div>
        <div class="flex flex-col md:flex-row gap-2">
          <VaButton preset="secondary" icon="mso-campaign" :disabled="!selectedUsers.length" @click="openCampaignModal">
            {{ t('taifa.misc.users.campaign.send', { n: selectedUsers.length }) }}
          </VaButton>
          <VaButton @click="showAddUserModal">{{ t('taifa.misc.users.addUser') }}</VaButton>
        </div>
      </div>

      <UsersTable
        v-model:sort-by="sorting.sortBy"
        v-model:sorting-order="sorting.sortingOrder"
        v-model:selected="selectedUsers"
        :users="users"
        :projects="projects"
        :loading="isLoading"
        :pagination="pagination"
        @editUser="showEditUserModal"
        @deleteUser="onUserDelete"
      />
    </VaCardContent>
  </VaCard>

  <VaModal
    v-slot="{ cancel, ok }"
    v-model="doShowEditUserModal"
    size="small"
    mobile-fullscreen
    close-button
    hide-default-actions
    :before-cancel="beforeEditFormModalClose"
  >
    <h1 class="va-h5">{{ userToEdit ? t('taifa.misc.users.editUser') : t('taifa.misc.users.addUser') }}</h1>
    <EditUserForm
      ref="editFormRef"
      :user="userToEdit"
      :save-button-label="userToEdit ? t('taifa.misc.common.save') : t('taifa.misc.users.add')"
      @close="cancel"
      @save="
        (user) => {
          onUserSaved(user)
          ok()
        }
      "
    />
  </VaModal>

  <!-- Email campaign composer -->
  <VaModal
    v-slot="{ hide }"
    v-model="doShowCampaignModal"
    size="small"
    mobile-fullscreen
    close-button
    hide-default-actions
  >
    <h1 class="va-h5 mb-4">{{ t('taifa.misc.users.campaign.title') }}</h1>

    <p class="text-sm va-text-secondary mb-3">
      {{ t('taifa.misc.users.campaign.recipients', { n: selectedUsers.length }) }}
    </p>
    <div class="flex flex-wrap gap-1 mb-4 max-h-24 overflow-y-auto">
      <VaChip v-for="u in selectedUsers" :key="u.id" size="small" color="backgroundElement">
        {{ u.fullname || u.email || u.username }}
      </VaChip>
    </div>

    <VaInput
      v-model="campaignSubject"
      class="mb-3"
      :label="t('taifa.misc.users.campaign.subject')"
      :placeholder="t('taifa.misc.users.campaign.subjectPlaceholder')"
    />
    <VaTextarea
      v-model="campaignMessage"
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
      <VaButton preset="secondary" :disabled="campaignSending" @click="hide">
        {{ t('vuestic.cancel') }}
      </VaButton>
      <VaButton
        icon="mso-send"
        :loading="campaignSending"
        :disabled="!campaignSubject.trim() || !campaignMessage.trim()"
        @click="onSendCampaign(hide)"
      >
        {{ t('taifa.misc.users.campaign.sendNow') }}
      </VaButton>
    </div>
  </VaModal>
</template>
