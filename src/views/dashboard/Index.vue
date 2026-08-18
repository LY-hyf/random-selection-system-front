<template>
  <div class="dashboard-container">
    <!-- 顶部统计卡片 -->
    <el-row :gutter="20" class="panel-group">
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-people">
            <i class="el-icon-user card-panel-icon"></i>
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">专家总数</div>
            <div class="card-panel-num">{{ statistics.totalExperts }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-message">
            <i class="el-icon-user-solid card-panel-icon"></i>
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">本月新增专家</div>
            <div class="card-panel-num">{{ statistics.monthNewExperts }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-money">
            <i class="el-icon-s-order card-panel-icon"></i>
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">本月抽取次数</div>
            <div class="card-panel-num">{{ statistics.monthExtractCount }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-shopping">
            <i class="el-icon-s-custom card-panel-icon"></i>
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">在线用户数</div>
            <div class="card-panel-num">{{ statistics.onlineUsers }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <div class="chart-title">专家技术类型分布</div>
          <div ref="technicalChart" class="chart-container"></div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <div class="chart-title">专家申报类型分布</div>
          <div ref="applyTypeChart" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <div class="chart-title">专家级别分布</div>
          <div ref="levelChart" class="chart-container"></div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <div class="chart-title">近7天抽取趋势</div>
          <div ref="trendChart" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 最新抽取记录 -->
    <el-row style="margin-top: 20px">
      <el-col :span="24">
        <div class="chart-wrapper">
          <div class="chart-title">
            最新抽取记录
            <el-button size="mini" type="success" icon="el-icon-download" style="float: right" @click="handleExportLatest">导出</el-button>
          </div>
          <el-table ref="latestTable" :data="latestExtracts" style="width: 100%" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" />
            <el-table-column prop="batchNo" label="批次号" width="180" />
            <el-table-column prop="operator" label="操作人" />
            <el-table-column prop="extractTime" label="抽取时间" />
            <el-table-column prop="expertCount" label="专家数量" width="100" />
            <el-table-column label="操作" width="120">
              <template slot-scope="scope">
                <el-button size="mini" type="text" @click="handleViewBatch(scope.row)">查看专家</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <!-- 批次专家明细弹窗 -->
    <el-dialog title="批次专家明细" :visible.sync="batchVisible" width="700px">
      <el-descriptions title="批次信息" :column="3" border>
        <el-descriptions-item label="批次号">{{ currentBatch.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentBatch.operator }}</el-descriptions-item>
        <el-descriptions-item label="专家数量">{{ currentBatch.expertCount }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentBatch.experts" style="margin-top: 20px" border>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="expertName" label="姓名" />
        <el-table-column prop="applyTypeLabel" label="申报类型" />
        <el-table-column prop="technicalTypeLabel" label="技术类型" />
        <el-table-column prop="levelLabel" label="级别" />
        <el-table-column prop="phone" label="联系方式" />
        <el-table-column prop="company" label="工作单位" show-overflow-tooltip />
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import {
  getDashboardStatistics,
  getTechnicalDistribution,
  getLevelDistribution,
  getApplyTypeDistribution,
  getExtractTrend,
  getLatestExtracts
} from '@/api/dashboard'
import { downloadExcel } from '@/utils/download'

export default {
  name: 'Dashboard',
  data() {
    return {
      statistics: {
        totalExperts: 0,
        monthNewExperts: 0,
        monthExtractCount: 0,
        onlineUsers: 0
      },
      latestExtracts: [],
      charts: {},
      batchVisible: false,
      selectedBatches: [],
      currentBatch: {
        batchNo: '',
        operator: '',
        extractTime: '',
        expertCount: 0,
        experts: []
      }
    }
  },
  mounted() {
    this.initData()
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    Object.values(this.charts).forEach(chart => chart.dispose())
  },
  methods: {
    async initData() {
      await this.loadStatistics()
      await this.loadCharts()
      await this.loadLatestExtracts()
    },
    async loadStatistics() {
      const res = await getDashboardStatistics()
      this.statistics = res.data
    },
    async loadCharts() {
      const [technicalRes, levelRes, applyTypeRes, trendRes] = await Promise.all([
        getTechnicalDistribution(),
        getLevelDistribution(),
        getApplyTypeDistribution(),
        getExtractTrend()
      ])

      this.initTechnicalChart(technicalRes.data)
      this.initApplyTypeChart(applyTypeRes.data)
      this.initLevelChart(levelRes.data)
      this.initTrendChart(trendRes.data)
    },
    async loadLatestExtracts() {
      const res = await getLatestExtracts({ limit: 10 })
      this.latestExtracts = res.data
    },
    handleExportLatest() {
      // 导出最新抽取记录：勾选批次时按 batchNos 导出，未勾选则导出最近 10 条
      const params = { limit: 10 }
      if (this.selectedBatches.length > 0) {
        params.batchNos = this.selectedBatches.map(item => item.batchNo).join(',')
      }
      downloadExcel('/dashboard/latest-extracts/export', params, '最新抽取记录.xlsx')
        .then(() => {
          this.$message.success('导出成功')
        })
        .catch(() => {
          this.$message.error('导出失败')
        })
    },
    handleSelectionChange(val) {
      // 记录当前勾选的批次行
      this.selectedBatches = val
    },
    handleViewBatch(row) {
      // 打开批次专家明细弹窗
      this.currentBatch = row
      this.batchVisible = true
    },
    initTechnicalChart(data) {
      const chart = echarts.init(this.$refs.technicalChart)
      this.charts.technical = chart
      chart.setOption({
        tooltip: { trigger: 'item' },
        legend: { bottom: '5%', left: 'center' },
        series: [{
          name: '技术类型',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: false, position: 'center' },
          emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
          labelLine: { show: false },
          data: data || []
        }]
      })
    },
    initApplyTypeChart(data) {
      const chart = echarts.init(this.$refs.applyTypeChart)
      this.charts.applyType = chart
      chart.setOption({
        tooltip: { trigger: 'item' },
        legend: { bottom: '5%', left: 'center' },
        series: [{
          name: '申报类型',
          type: 'pie',
          radius: '50%',
          data: data || [],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      })
    },
    initLevelChart(data) {
      const chart = echarts.init(this.$refs.levelChart)
      this.charts.level = chart
      chart.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: [{ type: 'category', data: (data || []).map(item => item.level), axisTick: { alignWithLabel: true } }],
        yAxis: [{ type: 'value' }],
        series: [{
          name: '人数',
          type: 'bar',
          barWidth: '60%',
          data: (data || []).map(item => item.count),
          itemStyle: { color: '#409EFF' }
        }]
      })
    },
    initTrendChart(data) {
      const chart = echarts.init(this.$refs.trendChart)
      this.charts.trend = chart
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: (data || {}).dates || [] },
        yAxis: { type: 'value' },
        series: [{
          name: '抽取次数',
          type: 'line',
          smooth: true,
          lineStyle: { width: 3, color: '#67C23A' },
          areaStyle: { color: 'rgba(103, 194, 58, 0.2)' },
          data: (data || {}).counts || []
        }]
      })
    },
    handleResize() {
      Object.values(this.charts).forEach(chart => chart.resize())
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f0f2f5;
}

.panel-group {
  margin-top: 18px;
}

.card-panel-col {
  margin-bottom: 20px;
}

.card-panel {
  height: 108px;
  cursor: pointer;
  font-size: 12px;
  position: relative;
  overflow: hidden;
  color: #666;
  background: #fff;
  box-shadow: 4px 4px 40px rgba(0, 0, 0, 0.05);
  border-color: rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
}

.card-panel-icon-wrapper {
  margin: 14px 0 0 14px;
  padding: 16px;
  transition: all 0.38s ease-out;
  border-radius: 6px;
}

.card-panel-icon {
  float: left;
  font-size: 48px;
}

.card-panel-description {
  float: right;
  font-weight: bold;
  margin-left: 20px;
}

.card-panel-text {
  line-height: 18px;
  color: rgba(0, 0, 0, 0.45);
  font-size: 16px;
  margin-bottom: 12px;
}

.card-panel-num {
  font-size: 20px;
  color: #333;
}

.icon-people { color: #40c9c6; }
.icon-message { color: #36a3f7; }
.icon-money { color: #f4516c; }
.icon-shopping { color: #34bfa3; }

.chart-wrapper {
  background: #fff;
  padding: 16px 16px 0;
  margin-bottom: 20px;
}

.chart-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
  color: #333;
}

.chart-container {
  width: 100%;
  height: 300px;
}
</style>