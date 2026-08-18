<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="权限名称">
          <el-input v-model="queryParams.permissionName" placeholder="请输入权限名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <div class="table-header">
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增权限</el-button>
      </div>
      <el-table v-loading="loading" :data="tableData" style="width: 100%" row-key="id" default-expand-all>
        <el-table-column prop="permissionName" label="权限名称" />
        <el-table-column prop="permissionCode" label="权限编码" />
        <el-table-column prop="permissionType" label="权限类型">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.permissionType === 'menu'" type="primary">菜单</el-tag>
            <el-tag v-else-if="scope.row.permissionType === 'button'" type="success">按钮</el-tag>
            <el-tag v-else type="warning">API</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路径" />
        <el-table-column prop="component" label="组件" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="success">启用</el-tag>
            <el-tag v-else type="danger">禁用</el-tag>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px">
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="父级权限">
          <el-select v-model="form.parentId" placeholder="请选择父级权限" clearable style="width: 100%">
            <el-option :value="0" label="顶级权限" />
            <el-option
              v-for="item in parentOptions"
              :key="item.id"
              :label="item.permissionName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="权限名称" prop="permissionName">
          <el-input v-model="form.permissionName" />
        </el-form-item>
        <el-form-item label="权限编码" prop="permissionCode">
          <el-input v-model="form.permissionCode" />
        </el-form-item>
        <el-form-item label="权限类型">
          <el-select v-model="form.permissionType" placeholder="请选择" style="width: 100%">
            <el-option label="菜单权限" value="menu" />
            <el-option label="按钮权限" value="button" />
            <el-option label="API权限" value="api" />
          </el-select>
        </el-form-item>
        <el-form-item label="路由路径">
          <el-input v-model="form.path" placeholder="菜单权限填写路由路径" />
        </el-form-item>
        <el-form-item label="组件路径">
          <el-input v-model="form.component" placeholder="菜单权限填写组件路径" />
        </el-form-item>
        <el-form-item label="API地址">
          <el-input v-model="form.apiUrl" placeholder="API权限填写接口地址" />
        </el-form-item>
        <el-form-item label="请求方法">
          <el-select v-model="form.method" placeholder="请选择" clearable style="width: 100%">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="PUT" value="PUT" />
            <el-option label="DELETE" value="DELETE" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getPermissionPage,
  getPermissionTree,
  addPermission,
  updatePermission,
  deletePermission
} from '@/api/permission'
import Pagination from '@/components/Pagination'

export default {
  name: 'PermissionManage',
  components: { Pagination },
  data() {
    return {
      loading: false,
      tableData: [],
      total: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        permissionName: undefined
      },
      dialogVisible: false,
      dialogTitle: '',
      submitLoading: false,
      form: {
        id: undefined,
        parentId: 0,
        permissionName: '',
        permissionCode: '',
        permissionType: 'menu',
        path: '',
        component: '',
        apiUrl: '',
        method: '',
        sort: 0,
        status: 1
      },
      rules: {
        permissionName: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
        permissionCode: [{ required: true, message: '请输入权限编码', trigger: 'blur' }]
      },
      parentOptions: []
    }
  },
  created() {
    this.getList()
    this.loadParentOptions()
  },
  methods: {
    async getList() {
      this.loading = true
      try {
        const res = await getPermissionPage(this.queryParams)
        this.tableData = res.data.records
        this.total = res.data.total
      } finally {
        this.loading = false
      }
    },
    async loadParentOptions() {
      const res = await getPermissionTree()
      this.parentOptions = this.flattenTree(res.data || [])
    },
    flattenTree(tree) {
      const result = []
      const traverse = (nodes) => {
        nodes.forEach(node => {
          result.push(node)
          if (node.children && node.children.length > 0) {
            traverse(node.children)
          }
        })
      }
      traverse(tree)
      return result
    },
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        permissionName: undefined
      }
      this.getList()
    },
    handleAdd() {
      this.dialogTitle = '新增权限'
      this.form = {
        id: undefined,
        parentId: 0,
        permissionName: '',
        permissionCode: '',
        permissionType: 'menu',
        path: '',
        component: '',
        apiUrl: '',
        method: '',
        sort: 0,
        status: 1
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogTitle = '编辑权限'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          this.submitLoading = true
          try {
            if (this.form.id) {
              await updatePermission(this.form.id, this.form)
            } else {
              await addPermission(this.form)
            }
            this.$message.success(this.form.id ? '修改成功' : '新增成功')
            this.dialogVisible = false
            this.getList()
            this.loadParentOptions()
          } catch (e) {
            // 错误提示已由 request.js 统一弹出，这里静默兜底
          } finally {
            this.submitLoading = false
          }
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确认删除该权限吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deletePermission(row.id)
          this.$message.success('删除成功')
          this.getList()
          this.loadParentOptions()
        } catch (e) {
          // 错误提示已由 request.js 统一弹出，这里静默兜底
        }
      })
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
</style>