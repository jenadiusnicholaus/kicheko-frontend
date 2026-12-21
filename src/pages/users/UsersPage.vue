<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import UsersTable from './widgets/UsersTable.vue'
import EditUserForm from './widgets/EditUserForm.vue'
import { User } from './types'
import { useUsers } from './composables/useUsers'
import { useModal, useToast } from 'vuestic-ui'
import { useProjects } from '../projects/composables/useProjects'
import EmailCampaignModal, { type CampaignRecipient } from '../../components/EmailCampaignModal.vue'
import { useUsersStore } from '../../stores/users'

const { t } = useI18n()
const router = useRouter()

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

const campaignRecipients = computed<CampaignRecipient[]>(() =>
  selectedUsers.value.map((u) => ({ id: u.id, label: u.fullname || u.email || u.username })),
)
const usersStore = useUsersStore()
const campaignPool = computed<CampaignRecipient[]>(() =>
  usersStore.items.map((u) => ({ id: u.id, label: u.fullname || u.email || u.username })),
)

const { confirm } = useModal()

const onCampaignAdded = () => {
  selectedUsers.value = []
  router.push({ name: 'admin-campaigns' })
}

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
          <VaInput v-model="filters.search" :placeholder="t('taifa.misc.common.search')">
            <template #prependInner>
              <VaIcon name="search" color="secondary" size="small" />
            </template>
          </VaInput>
        </div>
        <div class="flex flex-col md:flex-row gap-2">
          <VaButton
            preset="secondary"
            icon="mso-campaign"
            :disabled="!selectedUsers.length"
            @click="doShowCampaignModal = true"
          >
            {{ t('taifa.misc.users.campaign.add', { n: selectedUsers.length }) }}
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

  <EmailCampaignModal
    v-model="doShowCampaignModal"
    :recipients="campaignRecipients"
    :pool="campaignPool"
    @added="onCampaignAdded"
  />
</template>
