<script lang="ts" setup>
import logo from "@@/assets/images/layouts/logo.png?url"
import { useLayoutMode } from "@@/composables/useLayoutMode"

interface Props {
  collapse?: boolean
}

const { collapse = true } = defineProps<Props>()

const { isTop } = useLayoutMode()
</script>

<template>
  <div class="layout-logo-container" :class="{ 'collapse': collapse, 'layout-mode-top': isTop }">
    <transition name="layout-logo-fade">
      <router-link v-if="collapse" key="collapse" to="/">
        <img :src="logo" class="layout-logo">
      </router-link>
      <router-link v-else key="expand" to="/">
        <div class="layout-logo-brand" style="color: aliceblue;font-size: 18;">
          <svg class="brand-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3h6a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-3H5a2 2 0 0 1-2-2V5zm2 0v7h4V5H5zm6 5v7h10v-7H11z" />
          </svg>
          <span class="brand-title" style="color: aliceblue;font-size: 18;">资产管理</span>
        </div>
      </router-link>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.layout-logo-container {
  position: relative;
  width: 100%;
  height: var(--v3-header-height);
  line-height: var(--v3-header-height);
  text-align: center;
  overflow: hidden;
  .layout-logo {
    display: none;
  }
  .layout-logo-text {
    height: 100%;
    vertical-align: middle;
  }
  .layout-logo-brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    text-decoration: none;
    color: var(--el-text-color-primary);
    .brand-icon {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }
    .brand-title {
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.layout-mode-top {
  height: var(--v3-navigationbar-height);
  line-height: var(--v3-navigationbar-height);
}

.collapse {
  .layout-logo {
    width: 32px;
    height: 32px;
    vertical-align: middle;
    display: inline-block;
  }
  .layout-logo-text {
    display: none;
  }
}
</style>
