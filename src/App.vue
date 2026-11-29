<script setup lang="ts">
import ToolDevHarness from './harness/ToolDevHarness.vue';
import { MY_TOOL_MANIFEST } from './tools/my-tool/manifest';
</script>

<template>
  <ToolDevHarness :manifest="MY_TOOL_MANIFEST" />
</template>
