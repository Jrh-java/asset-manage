<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">设备保养概览</div>
      </template>
      <p class="desc">
        欢迎进入设备保养模块。请通过左侧菜单进入具体功能页面：保养项目、保养计划、保养任务、保养工单。
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "EquipmentMaintenanceIndex" });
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