<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">保养工单</div>
      </template>
      <p class="desc">在此管理设备保养工单的创建、分派与跟踪。</p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "MaintenanceOrders" });
</script>

<style scoped lang="scss">
.page-container {
  padding: 16px;
}
.card-header {
  font-size: 16px;
  font-weight: 600;
}
.desc {
  color: var(--el-text-color-secondary);
}
</style>