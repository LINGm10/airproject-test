<template>
  <div class="image-uploader">
    <div class="upload-area" @click="triggerUpload" v-if="modelValue.length < 5">
      <el-icon :size="24" v-if="!uploading"><Plus /></el-icon>
      <el-icon :size="24" v-else class="is-loading"><Loading /></el-icon>
      <span>{{ uploading ? '上传中...' : '点击上传图片' }}</span>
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
import { Plus, Close, Loading } from '@element-plus/icons-vue'
import { uploadApi } from '@/api'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const uploading = ref(false)

function triggerUpload() {
  if (uploading.value) return
  fileInput.value?.click()
}

async function handleFileChange(e) {
  const files = e.target.files
  if (!files.length) return
  
  const maxSize = 5 * 1024 * 1024 // 5MB
  const validFiles = Array.from(files).filter(file => {
    if (file.size > maxSize) {
      ElMessage.warning(`图片 ${file.name} 超过 5MB 限制`)
      return false
    }
    if (!file.type.startsWith('image/')) {
      ElMessage.warning(`${file.name} 不是图片文件`)
      return false
    }
    return true
  })
  
  if (!validFiles.length) {
    e.target.value = ''
    return
  }
  
  uploading.value = true
  const newImages = [...props.modelValue]
  
  try {
    for (const file of validFiles) {
      const result = await uploadApi.uploadImage(file)
      if (result.url) {
        newImages.push(result.url)
      }
    }
    emit('update:modelValue', newImages)
    ElMessage.success(`成功上传 ${validFiles.length} 张图片`)
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '上传失败')
  } finally {
    uploading.value = false
    e.target.value = ''
  }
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
