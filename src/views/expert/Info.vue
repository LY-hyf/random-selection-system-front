<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="申报类型">
          <el-select v-model="queryParams.applyType" placeholder="请选择" clearable>
            <el-option
              v-for="item in dictOptions.applyTypeOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="技术类型">
          <el-select v-model="queryParams.technicalType" placeholder="请选择" clearable>
            <el-option
              v-for="item in filteredTechnicalOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="级别">
          <el-select v-model="queryParams.level" placeholder="请选择" clearable>
            <el-option
              v-for="item in dictOptions.levelOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-container">
      <div class="table-header">
        <el-button type="primary" icon="el-icon-s-promotion" @click="handleExtract">随机抽取</el-button>
        <el-button type="success" icon="el-icon-plus" @click="handleAdd">新增专家</el-button>
        <el-button type="warning" icon="el-icon-upload2" @click="handleImport">导入专家</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="birthday" label="出生年月" />
        <el-table-column prop="educationLabel" label="学历" />
        <el-table-column prop="company" label="工作单位" show-overflow-tooltip />
        <el-table-column prop="applyTypeLabel" label="申报类型" />
        <el-table-column prop="technicalTypeLabel" label="技术类型" />
        <el-table-column prop="levelLabel" label="级别" />
        <el-table-column prop="phone" label="联系方式" />
        <el-table-column prop="extractStatus" label="抽取状态">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.extractStatus === '未抽取'" type="success">未抽取</el-tag>
            <el-tag v-else-if="scope.row.extractStatus === '已抽取'" type="danger">已抽取</el-tag>
            <el-tag v-else type="warning">冷却中</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" type="text" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="text" style="color: #f56c6c" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>

    <!-- 抽取结果弹窗 -->
    <el-dialog title="抽取结果" :visible.sync="extractVisible" width="600px">
      <div v-if="extractResult.isFromCache" class="cache-tip">
        <el-tag type="warning">本次结果为5分钟内缓存数据</el-tag>
      </div>
      <el-descriptions title="抽取信息" :column="2" border>
        <el-descriptions-item label="批次号">{{ extractResult.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="抽取时间">{{ extractResult.extractTime }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="extractResult.experts" style="margin-top: 20px" border>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="technicalTypeLabel" label="技术类型" />
        <el-table-column prop="levelLabel" label="级别" />
        <el-table-column prop="company" label="工作单位" show-overflow-tooltip />
        <el-table-column prop="phone" label="联系方式" />
      </el-table>
      <div slot="footer">
        <el-button @click="extractVisible = false">关闭</el-button>
        <el-button type="success" icon="el-icon-download" :disabled="!extractResult.batchNo" @click="handleExportResult">导出</el-button>
        <el-button type="primary" @click="handleReExtract">重新抽取</el-button>
      </div>
    </el-dialog>

    <!-- 编辑弹窗 -->
    <el-dialog title="编辑专家" :visible.sync="editVisible" width="600px">
      <el-form ref="editForm" :model="editForm" :rules="rules" label-width="100px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="出生年月" prop="birthday">
          <el-date-picker v-model="editForm.birthday" type="date" value-format="yyyy-MM-dd" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="学历" prop="education">
          <el-select v-model="editForm.education" placeholder="请选择" style="width: 100%">
            <el-option label="博士" value="博士" />
            <el-option label="硕士" value="硕士" />
            <el-option label="本科" value="本科" />
            <el-option label="大专" value="大专" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作单位" prop="company">
          <el-input v-model="editForm.company" />
        </el-form-item>
        <el-form-item label="申报类型" prop="applyType">
          <el-select v-model="editForm.applyType" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in dictOptions.applyTypeOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="技术类型" prop="technicalType">
          <el-select v-model="editForm.technicalType" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in editFilteredTechnicalOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="级别" prop="level">
          <el-select v-model="editForm.level" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in dictOptions.levelOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系方式" prop="phone">
          <el-input v-model="editForm.phone" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="editLoading" @click="submitEdit">确定</el-button>
      </div>
    </el-dialog>

    <!-- 导入弹窗 -->
    <el-dialog title="导入专家" :visible.sync="importVisible" width="500px" :close-on-click-modal="false">
      <div class="import-content">
        <div class="import-tip">
          <p>请按照模板格式上传 Excel 文件</p>
          <el-button type="text" icon="el-icon-download" @click="handleDownloadTemplate">下载模板</el-button>
        </div>
        <el-upload
          ref="uploadRef"
          drag
          :auto-upload="false"
          :limit="1"
          accept=".xlsx,.xls"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          :file-list="fileList"
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div class="el-upload__tip" slot="tip">仅支持 .xlsx / .xls 格式</div>
        </el-upload>
        <div v-if="importLoading" class="import-progress">
          <el-progress :percentage="100" :indeterminate="true" />
          <p>{{ uploadProgress }}</p>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="importVisible = false" :disabled="importLoading">取消</el-button>
        <el-button type="primary" :loading="importLoading" :disabled="!importFile" @click="submitImport">开始导入</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getExpertPage,
  extractExperts,
  updateExpert,
  deleteExpert,
  importExperts,
  downloadImportTemplate,
  getImportResult
} from '@/api/expert'
import { getDictByType } from '@/api/dict'
import Pagination from '@/components/Pagination'
import { downloadExcel } from '@/utils/download'

// 申报类型 → 技术类型 映射关系
const TECH_MAP = {
  medical: ['临床医学', '基础医学', '药学', '护理学'],
  education: ['教育学', '艺术学'],
  engineering: ['计算机科学', '土木工程', '机械工程'],
  economic: ['经济学', '金融学'],
  agriculture: ['农学'],
  culture: ['艺术学']
}

export default {
  name: 'ExpertInfo',
  components: { Pagination },
  data() {
    return {
      loading: false,
      tableData: [],
      total: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        applyType: undefined,
        technicalType: undefined,
        level: undefined,
        name: undefined
      },
      // 字典下拉选项（显示 dictValue 中文，提交 dictCode 编码）
      dictOptions: {
        applyTypeOptions: [],
        technicalTypeOptions: [],
        levelOptions: []
      },
      // 根据申报类型动态过滤后的技术类型选项（筛选表单）
      filteredTechnicalOptions: [],
      // 根据申报类型动态过滤后的技术类型选项（编辑弹窗）
      editFilteredTechnicalOptions: [],
      selectedRows: [],
      extractVisible: false,
      extractResult: {
        batchNo: '',
        extractTime: '',
        isFromCache: false,
        experts: []
      },
      editVisible: false,
      editLoading: false,
      editForm: {},
      rules: {
        name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        birthday: [{ required: true, message: '请选择出生年月', trigger: 'change' }],
        education: [{ required: true, message: '请选择学历', trigger: 'change' }],
        company: [{ required: true, message: '请输入工作单位', trigger: 'blur' }],
        applyType: [{ required: true, message: '请选择申报类型', trigger: 'change' }],
        technicalType: [{ required: true, message: '请选择技术类型', trigger: 'change' }],
        level: [{ required: true, message: '请选择级别', trigger: 'change' }],
        phone: [
          { required: true, message: '请输入联系方式', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      },
      importVisible: false,
      importFile: null,
      fileList: [],
      importLoading: false,
      uploadProgress: '',
      pollingTimer: null
    }
  },
  watch: {
    'queryParams.applyType'(newVal) {
      if (newVal) {
        const allowedLabels = TECH_MAP[newVal] || []
        this.filteredTechnicalOptions = this.dictOptions.technicalTypeOptions.filter(
          item => allowedLabels.includes(item.dictValue)
        )
      } else {
        this.filteredTechnicalOptions = []
      }
      this.queryParams.technicalType = undefined
    },
    'editForm.applyType'(newVal) {
      if (newVal) {
        const allowedLabels = TECH_MAP[newVal] || []
        this.editFilteredTechnicalOptions = this.dictOptions.technicalTypeOptions.filter(
          item => allowedLabels.includes(item.dictValue)
        )
      } else {
        this.editFilteredTechnicalOptions = []
      }
      this.editForm.technicalType = ''
    }
  },
  created() {
    this.getFilterOptions()
    this.getList()
  },
  methods: {
    async getFilterOptions() {
      // 下拉选项改从数据字典获取：显示 dictValue（中文），提交 dictCode（编码）
      try {
        const [applyRes, techRes, levelRes] = await Promise.all([
          getDictByType('apply_type'),
          getDictByType('technical_type'),
          getDictByType('level')
        ])
        this.dictOptions.applyTypeOptions = applyRes.data || []
        this.dictOptions.technicalTypeOptions = techRes.data || []
        this.dictOptions.levelOptions = levelRes.data || []
      } catch (error) {
        console.error('加载字典失败', error)
      }
    },
    async getList() {
      this.loading = true
      try {
        const res = await getExpertPage(this.queryParams)
        this.tableData = res.data.records
        this.total = res.data.total
      } finally {
        this.loading = false
      }
    },
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        applyType: undefined,
        technicalType: undefined,
        level: undefined,
        name: undefined
      }
      this.getList()
    },
    handleSelectionChange(val) {
      this.selectedRows = val
    },
    async handleExtract() {
      // 抽取条件改为「任意一个及以上」：申报类型、技术类型、级别均非必填，可任意组合
      // 未选择的字段传空字符串 ""，后端按 OR 逻辑匹配
      if (!this.queryParams.applyType && !this.queryParams.technicalType && !this.queryParams.level) {
        this.$message.warning('请至少选择申报类型、技术类型、级别中的任意一个')
        return
      }
      try {
        const res = await extractExperts({
          applyType: this.queryParams.applyType || '',
          technicalType: this.queryParams.technicalType || '',
          level: this.queryParams.level || ''
        })
        // 后端返回 1~5 位专家，直接用返回的 experts 数组渲染（允许少于 5 位）
        this.extractResult = res.data
        this.extractVisible = true
        this.getList()
      } catch (error) {
        // 错误提示已由 request.js 统一弹出（含「没有符合条件的专家」等后端 msg），这里静默兜底
      }
    },
    handleReExtract() {
      this.extractVisible = false
      setTimeout(() => {
        this.handleExtract()
      }, 100)
    },
    handleExportResult() {
      // 导出当前批次抽取结果
      if (!this.extractResult.batchNo) {
        this.$message.warning('暂无批次号，无法导出')
        return
      }
      downloadExcel('/experts/export', { batchNo: this.extractResult.batchNo }, `抽取结果_${this.extractResult.batchNo}.xlsx`)
        .then(() => {
          this.$message.success('导出成功')
        })
        .catch(() => {
          this.$message.error('导出失败')
        })
    },
    handleAdd() {
      this.$router.push('/expert/add')
    },
    handleEdit(row) {
      this.editForm = { ...row }
      this.editVisible = true
      // 根据当前申报类型初始化技术类型选项
      const allowedLabels = TECH_MAP[this.editForm.applyType] || []
      this.editFilteredTechnicalOptions = this.dictOptions.technicalTypeOptions.filter(
        item => allowedLabels.includes(item.dictValue)
      )
    },
    submitEdit() {
      this.$refs.editForm.validate(async valid => {
        if (valid) {
          this.editLoading = true
          try {
            await updateExpert(this.editForm.id, this.editForm)
            this.$message.success('修改成功')
            this.editVisible = false
            this.getList()
          } catch (e) {
            // 错误提示已由 request.js 统一弹出，这里静默兜底
          } finally {
            this.editLoading = false
          }
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确认删除该专家吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteExpert(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (e) {
          // 错误提示已由 request.js 统一弹出，这里静默兜底
        }
      })
    },
    handleImport() {
      this.importVisible = true
      this.importFile = null
      this.fileList = []
      this.uploadProgress = ''
    },
    handleFileChange(file, fileList) {
      this.importFile = file.raw
      this.fileList = fileList
    },
    handleFileRemove() {
      this.importFile = null
      this.fileList = []
    },
    handleDownloadTemplate() {
      downloadImportTemplate().then(res => {
        const blob = new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = '专家导入模板.xlsx'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(a.href)
        this.$message.success('模板下载成功')
      }).catch(() => {
        this.$message.error('模板下载失败')
      })
    },
    async submitImport() {
      if (!this.importFile) {
        this.$message.warning('请选择文件')
        return
      }
      const formData = new FormData()
      formData.append('file', this.importFile)
      this.importLoading = true
      this.uploadProgress = '正在上传文件...'
      try {
        const res = await importExperts(formData)
        if (res.code === 200) {
          const taskId = res.data
          this.$message.success('任务已提交，后台正在导入...')
          this.startPolling(taskId)
        } else {
          this.$message.error('提交任务失败: ' + res.msg)
          this.importLoading = false
        }
      } catch (error) {
        console.error('提交任务失败', error)
        this.importLoading = false
      }
    },
    startPolling(taskId) {
      const maxRetries = 420
      const intervalMs = 1000
      let count = 0
      this.pollingTimer = setInterval(async () => {
        count++
        try {
          const res = await getImportResult(taskId)
          const data = res.data
          console.log(`第 ${count} 次轮询, status: ${data.status}`)
          if (data.status === 'SUCCESS') {
            clearInterval(this.pollingTimer)
            this.pollingTimer = null
            this.$message.success(
              `导入完成！共 ${data.totalCount} 条，成功 ${data.successCount} 条，失败 ${data.failCount} 条`
            )
            console.log('导入结果详情:', data)
            this.importLoading = false
            this.importVisible = false
            this.getList()
            return
          }
          if (data.status === 'FAILED') {
            clearInterval(this.pollingTimer)
            this.pollingTimer = null
            this.$message.error(`导入失败：${data.message}`)
            this.importLoading = false
            return
          }
          if (data.status === 'NOT_FOUND' || data.status === 'ERROR') {
            clearInterval(this.pollingTimer)
            this.pollingTimer = null
            this.$message.warning(`查询异常：${data.message}`)
            this.importLoading = false
            return
          }
          this.uploadProgress = `导入中... (第 ${count} 次查询)`
        } catch (error) {
          console.error('轮询失败', error)
        }
        if (count >= maxRetries) {
          clearInterval(this.pollingTimer)
          this.pollingTimer = null
          this.$message.warning('导入超时（2分钟），请稍后查看结果或联系管理员')
          this.importLoading = false
        }
      }, intervalMs)
    }
  },
  beforeDestroy() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer)
      this.pollingTimer = null
    }
  }
}
</script>

<style scoped>
.filter-container {
  margin-bottom: 20px;
}

.table-header {
  margin-bottom: 20px;
}

.cache-tip {
  margin-bottom: 15px;
}

.import-content {
  padding: 10px 0;
}

.import-tip {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.import-tip p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.import-progress {
  margin-top: 20px;
  text-align: center;
}

.import-progress p {
  margin-top: 10px;
  color: #909399;
  font-size: 13px;
}
</style>