<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">保养任务</div>
      </template>
      <p class="desc">在此查看与处理设备保养任务的执行情况。</p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "MaintenanceTasks" });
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