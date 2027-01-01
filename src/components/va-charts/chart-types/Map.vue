<template>
  <canvas ref="canvas" style="max-width: 100%" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, ChartOptions } from 'chart.js'
import { ChoroplethController, ProjectionScale, ColorScale, GeoFeature } from 'chartjs-chart-geo'
import { watchEffect } from 'vue'
import { ChartData } from 'chart.js'
import { useColors } from 'vuestic-ui'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  ChoroplethController,
  ProjectionScale,
  ColorScale,
  GeoFeature,
)

const canvas = ref<HTMLCanvasElement | null>(null)

const { getColor: themeColor, colorToRgba } = useColors()

function getColor(revenue: number) {
  const base = themeColor('info')
  return revenue >= 0.9 ? base : revenue > 0.4 ? colorToRgba(base, 0.65) : colorToRgba(base, 0.15)
}

const props = defineProps<{
  options?: ChartOptions<'choropleth'>
  data: ChartData<'choropleth', { feature: any; value: number }[], string>
}>()

watchEffect(() => {
  if (canvas.value === null) {
    return
  }

  new ChartJS(canvas.value.getContext('2d')!, {
    type: 'choropleth',
    data: props.data,
    options: {
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        projection: {
          axis: 'x',
          projection: 'mercator',
          projectionScale: 1.6,
        },
        color: {
          axis: 'x',
          quantize: 5,
          display: false,
          interpolate: getColor,
        },
      },
      animation: false,
    },
  })
})
</script>
