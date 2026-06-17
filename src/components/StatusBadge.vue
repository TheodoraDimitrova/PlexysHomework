<template>
  <span class="badge" :class="badgeClass">{{ displayLabel }}</span>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ value: string; type?: "status" | "priority" }>();

const LABELS: Record<string, string> = {
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const displayLabel = computed(() => LABELS[props.value] ?? props.value ?? "—");

// CSS class: replace underscores with dashes for CSS compatibility
const badgeClass = computed(() => {
  const v = (props.value ?? "").toLowerCase().replace(/_/g, "-");
  return `badge--${v}`;
});
</script>

<style scoped>
.badge {
  display: inline-block;
  padding: 0.28em 0.7em;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  border: 1px solid transparent;
}

/* status badges */
.badge--new {
  background: #eff6ff;
  color: #2563eb;
  border-color: #bfdbfe;
}
.badge--in-progress {
  background: #fffbeb;
  color: #b45309;
  border-color: #fde68a;
}
.badge--resolved {
  background: #f0fdf4;
  color: #16a34a;
  border-color: #bbf7d0;
}
.badge--closed {
  background: #f8fafc;
  color: #64748b;
  border-color: #e2e8f0;
}

/* Priority Badges */
.badge--low {
  background: #f0fdf4;
  color: #15803d;
  border-color: #bbf7d0;
}
.badge--medium {
  background: #f0f9ff;
  color: #0369a1;
  border-color: #bae6fd;
}
.badge--high {
  background: #fff7ed;
  color: #c2410c;
  border-color: #fed7aa;
}
.badge--urgent {
  background: #fff1f2;
  color: #be123c;
  border-color: #fecdd3;
}
</style>
