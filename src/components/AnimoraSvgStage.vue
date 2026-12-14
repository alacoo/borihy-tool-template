<script setup lang="ts">
import { computed, useId } from 'vue';
import {
  evaluateAnimoraFrame,
  PLANET_ELEMENT_ID,
  type AnimoraProject,
  type EvaluatedAnimoraNode,
} from '../utils/animoraSvgEngine';

const props = withDefaults(
  defineProps<{
    project: AnimoraProject;
    timeSec: number;
    svgClass?: string;
  }>(),
  {
    svgClass: '',
  }
);

const rawId = useId();
const planetMaskId = `brh-animora-planet-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

const evaluatedNodes = computed<EvaluatedAnimoraNode[]>(() =>
  evaluateAnimoraFrame(props.project, props.timeSec)
);

const planetCutouts = computed<EvaluatedAnimoraNode[]>(() =>
  evaluatedNodes.value.filter((node) => node.isPlanetCutout && node.opacity > 0.001)
);

const renderNodes = computed<EvaluatedAnimoraNode[]>(() =>
  evaluatedNodes.value.filter((node) => !node.isPlanetCutout && node.opacity > 0.001)
);
</script>

<template>
  <svg
    :class="svgClass"
    :viewBox="`0 0 ${project.width} ${project.height}`"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <mask
        :id="planetMaskId"
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        :width="project.width"
        :height="project.height"
      >
        <rect
          x="0"
          y="0"
          :width="project.width"
          :height="project.height"
          fill="#ffffff"
        />
        <path
          v-for="cutout in planetCutouts"
          :key="`mask-${cutout.id}`"
          :d="cutout.d"
          fill="none"
          stroke="#000000"
          :stroke-width="cutout.strokeWidth"
          stroke-linecap="round"
          stroke-linejoin="round"
          :stroke-dasharray="cutout.dashArray"
          :stroke-dashoffset="cutout.dashOffset"
          :opacity="cutout.opacity"
          :transform="cutout.transform || undefined"
        />
      </mask>
    </defs>

    <template v-for="node in renderNodes" :key="node.id">
      <rect
        v-if="node.type === 'rect'"
        :x="-node.width / 2"
        :y="-node.height / 2"
        :width="node.width"
        :height="node.height"
        :rx="node.rx"
        :ry="node.rx"
        :fill="node.fill"
        :fill-opacity="node.fillOpacity"
        :stroke="node.strokeWidth > 0 ? node.stroke : 'none'"
        :stroke-width="node.strokeWidth > 0 ? node.strokeWidth : undefined"
        :opacity="node.opacity"
        :transform="node.transform || undefined"
      />

      <g
        v-else-if="node.type === 'ellipse'"
        :mask="node.id === PLANET_ELEMENT_ID ? `url(#${planetMaskId})` : undefined"
      >
        <ellipse
          cx="0"
          cy="0"
          :rx="node.width / 2"
          :ry="node.height / 2"
          :fill="node.fill"
          :fill-opacity="node.fillOpacity"
          :opacity="node.opacity"
          :transform="node.transform || undefined"
        />
      </g>

      <path
        v-else-if="node.type === 'path'"
        :d="node.d"
        :fill="node.fill"
        :fill-opacity="node.fillOpacity"
        :stroke="node.strokeWidth > 0 ? node.stroke : 'none'"
        :stroke-width="node.strokeWidth > 0 ? node.strokeWidth : undefined"
        stroke-linecap="round"
        stroke-linejoin="round"
        :stroke-dasharray="node.dashArray"
        :stroke-dashoffset="node.dashOffset"
        :opacity="node.opacity"
        :transform="node.transform || undefined"
      />

      <g
        v-else-if="node.type === 'group'"
        :opacity="node.opacity"
        :transform="node.transform || undefined"
      >
        <path
          v-for="child in node.children"
          :key="child.id"
          :d="child.d"
          :fill="child.fill"
          :fill-opacity="child.fillOpacity"
          :stroke="child.strokeWidth > 0 ? child.stroke : 'none'"
          :stroke-width="child.strokeWidth > 0 ? child.strokeWidth : undefined"
          :opacity="child.opacity"
          :transform="child.transform || undefined"
        />
      </g>
    </template>
  </svg>
</template>
