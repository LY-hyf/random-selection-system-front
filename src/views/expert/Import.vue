<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <div slot="header">Excel批量导入</div>
          <el-upload
            class="upload-demo"
            drag
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            accept=".xlsx,.xls"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div slot="tip" class="el-upload__tip">只能上传 .xlsx / .xls 文件</div>
          </el-upload>
          <div style="margin-top: 20px">
            <el-button type="primary" :loading="uploadLoading" @click="handleUpload">开始导入</el-button>
            <el-button @click="downloadTemplate">下载模板</el-button>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div slot="header">导入结果</div>
          <div v-if="importResult">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="总记录数">{{ importResult.totalCount }}</el-descriptions-item>
              <el-descriptions-item label="成功数">
                <span style="color: #67c23a">{{ importResult.successCount }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="失败数">
                <span style="color: #f56c6c">{{ importResult.failCount }}</span>
              </el-descriptions-item>
            </el-descriptions>
            <el-table
              v-if="importResult.failDetails && importResult.failDetails.length > 0"
              :data="importResult.failDetails"
              style="margin-top: 20px"
              border
            >
              <el-table-column prop="row" label="行号" width="80" />
              <el-table-column prop="name" label="姓名" />
              <el-table-column prop="reason" label="失败原因" />
            </el-table>
          </div>
          <el-empty v-else description="暂无导入记录" />
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px">
      <div slot="header">导入历史记录</div>
      <el-table v-loading="loading" :data="records" style="width: 100%">
        <el-table-column prop="fileName" label="文件名" />
        <el-table-column prop="totalCount" label="总记录数" />
        <el-table-column prop="successCount" label="成功数" />
        <el-table-column prop="failCount" label="失败数" />
        <el-table-column prop="username" label="操作人" />
        <el-table-column prop="createTime" label="导入时间" />
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getRecords"
      />
    </el-card>
  </div>
</template>

<script>
import { importExperts, downloadImportTemplate, getImportRecords } from '@/api/expert'
import Pagination from '@/components/Pagination'

export default {
  name: 'ExpertImport',
  components: { Pagination },
  data() {
    return {
      fileList: [],
      uploadLoading: false,
      importResult: null,
      loading: false,
      records: [],
      total: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10
      }
    }
  },
  created() {
    this.getRecords()
  },
  methods: {
    handleFileChange(file, fileList) {
      this.fileList = fileList.slice(-1)
    },
    async handleUpload() {
      if (this.fileList.length === 0) {
        this.$message.warning('请选择要上传的文件')
        return
      }
      const formData = new FormData()
      formData.append('file', this.fileList[0].raw)
      this.uploadLoading = true
      try {
        const res = await importExperts(formData)
        this.importResult = res.data
        this.$message.success('导入完成')
        this.getRecords()
      } catch (e) {
        // 错误提示已由 request.js 统一弹出，这里静默兜底
      } finally {
        this.uploadLoading = false
        this.fileList = []
      }
    },
    async downloadTemplate() {
      try {
        const res = await downloadImportTemplate()
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = '专家导入模板.xlsx'
        link.click()
      } catch (e) {
        // 错误提示已由 request.js 统一弹出，这里静默兜底
      }
    },
    async getRecords() {
      this.loading = true
      try {
        const res = await getImportRecords(this.queryParams)
        this.records = res.data.records
        this.total = res.data.total
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.upload-demo {
  text-align: center;
}
</style>