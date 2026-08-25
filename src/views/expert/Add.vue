<template>
  <div class="app-container">
    <el-card>
      <div slot="header">
        <span>新增专家</span>
      </div>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px" style="max-width: 600px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="出生年月" prop="birthday">
          <el-date-picker
            v-model="form.birthday"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="学历" prop="education">
          <el-select v-model="form.education" placeholder="请选择学历" style="width: 100%">
            <el-option label="博士" value="博士" />
            <el-option label="硕士" value="硕士" />
            <el-option label="本科" value="本科" />
            <el-option label="大专" value="大专" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作单位" prop="company">
          <el-input v-model="form.company" placeholder="请输入工作单位" />
        </el-form-item>
        <el-form-item label="申报类型" prop="applyType">
          <el-select v-model="form.applyType" placeholder="请选择申报类型" style="width: 100%">
            <el-option
              v-for="item in dictOptions.applyTypeOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="技术类型" prop="technicalType">
          <el-select v-model="form.technicalType" placeholder="请选择技术类型" style="width: 100%">
            <el-option
              v-for="item in filteredTechnicalOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="级别" prop="level">
          <el-select v-model="form.level" placeholder="请选择级别" style="width: 100%">
            <el-option
              v-for="item in dictOptions.levelOptions"
              :key="item.dictCode"
              :label="item.dictValue"
              :value="item.dictCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系方式" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit">提交</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { addExpert } from '@/api/expert'
import { getDictByType } from '@/api/dict'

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
  name: 'ExpertAdd',
  data() {
    return {
      loading: false,
      form: {
        name: '',
        birthday: '',
        education: '',
        company: '',
        applyType: '',
        technicalType: '',
        level: '',
        phone: ''
      },
      // 字典下拉选项（显示 dictValue 中文，提交 dictCode 编码）
      dictOptions: {
        applyTypeOptions: [],
        technicalTypeOptions: [],
        levelOptions: []
      },
      // 根据申报类型动态过滤后的技术类型选项
      filteredTechnicalOptions: [],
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
      }
    }
  },
  watch: {
    'form.applyType'(newVal) {
      if (newVal) {
        const allowedLabels = TECH_MAP[newVal] || []
        this.filteredTechnicalOptions = this.dictOptions.technicalTypeOptions.filter(
          item => allowedLabels.includes(item.dictValue)
        )
      } else {
        this.filteredTechnicalOptions = []
      }
      this.form.technicalType = ''
    }
  },
  created() {
    this.getFilterOptions()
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
    handleSubmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          this.loading = true
          try {
            await addExpert(this.form)
            this.$message.success('新增成功')
            this.handleReset()
          } catch (e) {
            // 错误提示已由 request.js 统一弹出，这里静默兜底
          } finally {
            this.loading = false
          }
        }
      })
    },
    handleReset() {
      this.$refs.form.resetFields()
    }
  }
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
</style>