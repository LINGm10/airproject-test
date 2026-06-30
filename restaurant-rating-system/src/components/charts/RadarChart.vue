<template>
  <div ref="chartRef" style="width:100%;height:300px;"></div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: { type: Object, required: true }
})

const chartRef = ref(null)
let chartInstance = null

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  const d = props.data
  chartInstance.setOption({
    radar: {
      indicator: [
        { name: '口味', max: 5 },
        { name: '环境', max: 5 },
        { name: '服务', max: 5 },
        { name: '性价比', max: 5 }
      ],
      shape: 'circle',
      splitNumber: 5
    },
    series: [{
      type: 'radar',
      data: [{ value: [d.taste, d.environment, d.service, d.value], name: '评分' }],
      areaStyle: { color: 'rgba(64, 158, 255, 0.2)' },
      lineStyle: { color: '#409EFF', width: 2 },
      itemStyle: { color: '#409EFF' }
    }]
  })
}

onMounted(renderChart)
watch(() => props.data, renderChart, { deep: true })
onBeforeUnmount(() => chartInstance?.dispose())
</script>
