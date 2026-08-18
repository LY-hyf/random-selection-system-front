<template>
  <div class="app-container">
    <el-card class="filter-container">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="用户名">
          <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="queryParams.nickname" placeholder="请输入昵称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <div class="table-header">
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增用户</el-button>
      </div>
      <el-table v-loading="loading" :data="tableData" style="width: 100%">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="status" label="状态">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="success">启用</el-tag>
            <el-tag v-else type="danger">禁用</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="roleNames" label="角色">
          <template slot-scope="scope">
            <el-tag v-for="role in scope.row.roleNames" :key="role" size="mini" style="margin-right: 5px">{{ role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="250" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" type="text" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="text" @click="handleResetPwd(scope.row)">重置密码</el-button>
            <el-button size="mini" type="text" @click="handleAssignRole(scope.row)">分配角色</el-button>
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
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item v-if="!form.id" label="密码" prop="password">
          <el-input v-model="form.password" type="password" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" />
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

    <!-- 重置密码弹窗 -->
    <el-dialog title="重置密码" :visible.sync="pwdVisible" width="400px">
      <el-form ref="pwdForm" :model="pwdForm" :rules="pwdRules" label-width="100px">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="pwdForm.newPassword" type="password" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="pwdLoading" @click="submitResetPwd">确定</el-button>
      </div>
    </el-dialog>

    <!-- 分配角色弹窗 -->
    <el-dialog title="分配角色" :visible.sync="roleVisible" width="400px">
      <el-checkbox-group v-model="selectedRoles">
        <el-checkbox v-for="role in allRoles" :key="role.id" :label="role.id">{{ role.roleName }}</el-checkbox>
      </el-checkbox-group>
      <div slot="footer">
        <el-button @click="roleVisible = false">取消</el-button>
        <el-button type="primary" :loading="roleLoading" @click="submitAssignRole">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getUserPage,
  addUser,
  updateUser,
  deleteUser,
  resetPassword,
  getUserRoles,
  assignUserRoles
} from '@/api/user'
import { getAllRoles } from '@/api/role'
import Pagination from '@/components/Pagination'

export default {
  name: 'UserManage',
  components: { Pagination },
  data() {
    return {
      loading: false,
      tableData: [],
      total: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        username: undefined,
        nickname: undefined,
        status: undefined
      },
      dialogVisible: false,
      dialogTitle: '',
      submitLoading: false,
      form: {
        id: undefined,
        username: '',
        password: '',
        nickname: '',
        phone: '',
        status: 1
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
        nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      },
      pwdVisible: false,
      pwdLoading: false,
      pwdForm: { newPassword: '' },
      pwdRules: {
        newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }]
      },
      currentUserId: null,
      roleVisible: false,
      roleLoading: false,
      allRoles: [],
      selectedRoles: []
    }
  },
  created() {
    this.getList()
  },
  methods: {
    async getList() {
      this.loading = true
      try {
        const res = await getUserPage(this.queryParams)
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
        username: undefined,
        nickname: undefined,
        status: undefined
      }
      this.getList()
    },
    handleAdd() {
      this.dialogTitle = '新增用户'
      this.form = { id: undefined, username: '', password: '', nickname: '', phone: '', status: 1 }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.form.clearValidate()
      })
    },
    handleEdit(row) {
      this.dialogTitle = '编辑用户'
      this.form = { ...row, password: '' }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.form.clearValidate()
      })
    },
    handleSubmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          this.submitLoading = true
          try {
            if (this.form.id) {
              const { id, nickname, phone, status } = this.form
              await updateUser(id, { nickname, phone, status })
            } else {
              await addUser(this.form)
            }
            this.$message.success(this.form.id ? '修改成功' : '新增成功')
            this.dialogVisible = false
            this.getList()
          } catch (e) {
            // 错误提示已由 request.js 统一弹出，这里静默兜底
          } finally {
            this.submitLoading = false
          }
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确认删除该用户吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteUser(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (e) {
          // 错误提示已由 request.js 统一弹出，这里静默兜底
        }
      })
    },
    handleResetPwd(row) {
      this.currentUserId = row.id
      this.pwdForm = { newPassword: '' }
      this.pwdVisible = true
    },
    submitResetPwd() {
      this.$refs.pwdForm.validate(async valid => {
        if (valid) {
          this.pwdLoading = true
          try {
            await resetPassword(this.currentUserId, this.pwdForm.newPassword)
            this.$message.success('密码重置成功')
            this.pwdVisible = false
          } catch (e) {
            // 错误提示已由 request.js 统一弹出，这里静默兜底
          } finally {
            this.pwdLoading = false
          }
        }
      })
    },
    async handleAssignRole(row) {
      this.currentUserId = row.id
      const [rolesRes, userRolesRes] = await Promise.all([
        getAllRoles(),
        getUserRoles(row.id)
      ])
      this.allRoles = rolesRes.data
      this.selectedRoles = (userRolesRes.data || []).map(r => r.id)
      this.roleVisible = true
    },
    async submitAssignRole() {
      this.roleLoading = true
      try {
        await assignUserRoles(this.currentUserId, this.selectedRoles.filter(id => id !== null))
        this.$message.success('角色分配成功')
        this.roleVisible = false
        this.getList()
      } catch (e) {
        // 错误提示已由 request.js 统一弹出，这里静默兜底
      } finally {
        this.roleLoading = false
      }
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