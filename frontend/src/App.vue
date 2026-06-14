<template>
  <div class="flex h-screen" :style="{ color: store.themeColors.textPrimary }">
    <!-- Sidebar -->
    <div class="w-72 p-4 flex flex-col gap-4 overflow-y-auto transition-colors duration-300"
      :style="{ backgroundColor: store.themeColors.sidebarBg }">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-bold transition-colors duration-300" :style="{ color: store.themeColors.accent }">
          天文星图渲染器
        </h1>
        <button @click="store.toggleTheme"
          class="px-3 py-1.5 rounded text-sm transition-all duration-300 hover:opacity-80"
          :style="{
            backgroundColor: store.themeColors.sidebarSurface,
            color: store.themeColors.accent
          }"
          :title="store.theme === 'default' ? '切换到夜间护眼模式' : '切换到默认模式'">
          {{ store.theme === 'default' ? '🌙 护眼' : '☀️ 默认' }}
        </button>
      </div>

      <!-- Search -->
      <div>
        <input v-model="store.searchQuery" placeholder="搜索天体..."
          class="w-full rounded px-3 py-2 text-sm transition-colors duration-300"
          :style="{
            backgroundColor: store.themeColors.sidebarSurface,
            color: store.themeColors.textPrimary,
            caretColor: store.themeColors.accent
          }" />
        <div v-if="store.filteredStars.length" class="mt-1">
          <div v-for="s in store.filteredStars" :key="s.name"
            @click="store.selectedStar = s"
            class="p-2 rounded mt-1 cursor-pointer text-sm transition-colors duration-300"
            :style="{
              backgroundColor: store.themeColors.sidebarSurface,
              color: store.themeColors.textPrimary
            }"
            :class="{ 'hover:bg-gray-700': store.theme === 'default', 'hover:bg-eye-care-surface-hover': store.theme === 'eye-care' }">
            {{ s.name }} <span :style="{ color: store.themeColors.textMuted }">mag {{ s.mag }}</span>
          </div>
        </div>
      </div>

      <!-- Time Travel -->
      <div>
        <label class="text-xs transition-colors duration-300" :style="{ color: store.themeColors.textMuted }">时间旅行</label>
        <input type="datetime-local" v-model="dateStr" @input="updateDate"
          class="w-full rounded px-3 py-2 text-sm transition-colors duration-300"
          :style="{
            backgroundColor: store.themeColors.sidebarSurface,
            color: store.themeColors.textPrimary,
            caretColor: store.themeColors.accent
          }" />
      </div>

      <!-- Location -->
      <div>
        <label class="text-xs transition-colors duration-300" :style="{ color: store.themeColors.textMuted }">
          纬度: {{ store.latitude.toFixed(1) }}°
        </label>
        <input type="range" v-model.number="store.latitude" min="-90" max="90" step="0.1" class="w-full" />
      </div>

      <!-- Zoom -->
      <div>
        <label class="text-xs transition-colors duration-300" :style="{ color: store.themeColors.textMuted }">
          缩放: {{ store.zoom.toFixed(1) }}x
        </label>
        <input type="range" v-model.number="store.zoom" min="0.3" max="3" step="0.1" class="w-full" />
      </div>

      <!-- Toggles -->
      <div class="flex flex-col gap-2">
        <label class="flex items-center gap-2 text-sm">
          <input type="checkbox" v-model="store.showLabels" /> 星名标签
        </label>
        <label class="flex items-center gap-2 text-sm">
          <input type="checkbox" v-model="store.showConstLines" /> 星座连线
        </label>
        <label class="flex items-center gap-2 text-sm">
          <input type="checkbox" v-model="store.showGrid" /> 坐标网格
        </label>
      </div>

      <!-- Star Info -->
      <div v-if="store.selectedStar" class="rounded-xl p-3 transition-colors duration-300"
        :style="{ backgroundColor: store.themeColors.sidebarSurface }">
        <h3 class="font-bold transition-colors duration-300" :style="{ color: store.themeColors.accentSecondary }">
          {{ store.selectedStar.name }}
        </h3>
        <div class="text-xs mt-2 space-y-1 transition-colors duration-300" :style="{ color: store.themeColors.textSecondary }">
          <p>赤经: {{ store.selectedStar.ra.toFixed(2) }}h</p>
          <p>赤纬: {{ store.selectedStar.dec.toFixed(2) }}°</p>
          <p>视星等: {{ store.selectedStar.mag }}</p>
          <p>光谱型: {{ store.selectedStar.spectral }}</p>
        </div>
      </div>

      <!-- Constellation list -->
      <div class="text-xs">
        <h4 class="mb-1 transition-colors duration-300" :style="{ color: store.themeColors.textMuted }">可见星座</h4>
        <div v-for="c in store.CONSTELLATIONS" :key="c.name" class="py-1 transition-colors duration-300"
          :style="{ color: store.themeColors.textSecondary }">
          {{ c.nameCn }} <span :style="{ color: store.themeColors.textMuted }">({{ c.name }})</span>
        </div>
      </div>

      <div class="text-xs mt-auto transition-colors duration-300" :style="{ color: store.themeColors.textMuted }">
        LST: {{ store.localSiderealTime.toFixed(2) }}h
      </div>
    </div>

    <!-- Sky Canvas -->
    <div class="flex-1 relative">
      <StarCanvas />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useSkyStore } from './store/sky'
import StarCanvas from './components/StarCanvas.vue'

const store = useSkyStore()
const dateStr = ref(new Date().toISOString().slice(0, 16))
function updateDate() { store.viewDate = new Date(dateStr.value) }
</script>
