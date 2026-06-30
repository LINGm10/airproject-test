<template>
  <div class="image-uploader">
    <div class="upload-area" @click="triggerUpload">
      <el-icon :size="24"><Plus /></el-icon>
      <span>点击上传图片</span>
    </div>
    <div v-for="(img, idx) in modelValue" :key="idx" class="image-preview">
      <el-image :src="img" style="width:100px;height:100px;border-radius:4px;" fit="cover" />
      <el-button class="remove-btn" size="small" circle type="danger" @click="removeImage(idx)">
        <el-icon><Close /></el-icon>
      </el-button>
    </div>
    <input ref="fileInput" type="file" accept="image/*" multiple style="display:none" @change="handleFileChange" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Plus, Close } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)

function triggerUpload() {
  fileInput.value?.click()
}

function handleFileChange(e) {
  const files = e.target.files
  if (!files.length) return
  const newImages = [...props.modelValue]
  const maxSize = 500 * 1024
  Array.from(files).forEach(file => {
    if (file.size > maxSize) {
      ElMessage.warning(`图片 ${file.name} 超过 500KB 限制`)
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      newImages.push(ev.target.result)
      if (newImages.length === props.modelValue.length + Array.from(files).filter(f => f.size <= maxSize).length) {
        emit('update:modelValue', newImages)
      }
    }
    reader.readAsDataURL(file)
  })
  e.target.value = ''
}

function removeImage(idx) {
  const newImages = props.modelValue.filter((_, i) => i !== idx)
  emit('update:modelValue', newImages)
}
</script>

<style scoped>
.image-uploader {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: flex-start;
}
.upload-area {
  width: 100px;
  height: 100px;
  border: 2px dashed var(--border-color);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 12px;
  gap: 4px;
  transition: border-color 0.2s;
}
.upload-area:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}
.image-preview {
  position: relative;
}
.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 20px;
  height: 20px;
}
</style>
