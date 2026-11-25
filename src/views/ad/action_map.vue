<template>
  <div class="ad-data-wrapper">
    <div class="ad-data-list-content">
      <div class="ad-data-list">
        <div class="ad-data-list-header">回传配置</div>
        <el-form :inline="true" class="pick-form-inline">
          <el-form-item class="pick-form-item" label="预算">
            <el-select v-model="filter_down_channel_code" class="filter-select" clearable filterable placeholder="全部" @change="handleFilterChange">
              <el-option
                  v-for="item in budgetOptions"
                  :key="item.channel_code"
                  :label="item.channel_name"
                  :value="item.channel_code"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="媒体">
            <el-select v-model="filter_up_channel_code" class="filter-select" clearable filterable placeholder="全部" @change="handleFilterChange">
              <el-option
                  v-for="item in mediaOptions"
                  :key="item.channel_code"
                  :label="item.channel_name"
                  :value="item.channel_code"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="搜索">
            <el-input
                class="adv-link-search"
                clearable
                placeholder="应用名称 / 应用ID / 客户ID / 渠道号"
                prefix-icon="el-icon-search"
                v-model="search_keyword"
                @input="handleFilterChange"/>
          </el-form-item>
          <el-form-item class="pick-form-item">
            <el-button v-permission="'up_down_action:edit'" type="primary" @click="openAddDialog">添加</el-button>
          </el-form-item>
        </el-form>
        <el-table :data="tableData" stripe class="adv-media-table" empty-text="暂无回传配置" style="width: 100%">
          <el-table-column prop="budget_name" label="预算" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="media_name" label="媒体" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="public_channel_id" label="对外渠道号" min-width="120" show-overflow-tooltip/>
          <el-table-column prop="app_name" label="应用名称" min-width="120" show-overflow-tooltip/>
          <el-table-column prop="app_id" label="应用ID" min-width="140" show-overflow-tooltip/>
          <el-table-column prop="customer_id" label="客户ID" min-width="120" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.customer_id || '—' }}
            </template>
          </el-table-column>
          <el-table-column label="预算行为" min-width="140" show-overflow-tooltip>
            <template #default="scope">
              {{ actionLabel(scope.row.source_action_name, scope.row.source_action) }}
            </template>
          </el-table-column>
          <el-table-column label="媒体行为" min-width="140" show-overflow-tooltip>
            <template #default="scope">
              <el-tag v-if="scope.row.callback === 0" type="info" size="small" effect="plain">不回传</el-tag>
              <span v-else>{{ actionLabel(scope.row.target_action_name, scope.row.target_action) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right" align="center">
            <template #default="scope">
              <el-button v-permission="'up_down_action:edit'" type="primary" size="mini" @click="openEditDialog(scope.row)">编辑</el-button>
              <el-popconfirm title="确定删除吗？" @confirm="handleRemove(scope.row)">
                <template #reference>
                  <el-button v-permission="'up_down_action:edit'" type="danger" size="mini">删除</el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <div class="page-wrapper">
          <el-pagination
              class="page-pagination"
              background
              :current-page.sync="pageNum"
              :page-size="pageSize"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              @size-change="handleSizeChange"
              @current-change="listActionMap"/>
        </div>
      </div>
    </div>

    <el-dialog
        :title="isEdit ? '编辑回传配置' : '添加回传配置'"
        :visible.sync="dialogVisible"
        width="720px"
        :close-on-click-modal="false"
        @close="closeDialog">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="监测链接：" prop="media_link_id">
          <el-select
              v-model="form.media_link_id"
              filterable
              remote
              clearable
              placeholder="预算 / 媒体 / 对外渠道号 / 应用 / 应用ID / 客户ID"
              :remote-method="searchLinks"
              :loading="linkLoading"
              style="width: 100%"
              @change="handleLinkChange">
            <el-option
                v-for="item in linkOptions"
                :key="item.media_link_id"
                :label="item.label"
                :value="item.media_link_id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="预算：">
          <el-input :value="form.budget_name" disabled/>
        </el-form-item>
        <el-form-item label="媒体：">
          <el-input :value="form.media_name" disabled/>
        </el-form-item>
        <el-form-item label="客户ID：">
          <el-input v-model="form.customer_id" :disabled="isEdit" clearable placeholder="空表示该监测的兜底，不限客户"/>
        </el-form-item>
        <el-form-item label="预算行为：" prop="source_action">
          <el-select v-model="form.source_action" filterable placeholder="请选择" style="width: 100%">
            <el-option
                v-for="item in budgetActions"
                :key="item.action_type"
                :label="actionLabel(item.action_name, item.action_type)"
                :value="item.action_type"/>
          </el-select>
        </el-form-item>
        <el-form-item label="媒体行为：" prop="media_action">
          <el-select v-model="form.media_action" filterable placeholder="请选择" style="width: 100%">
            <el-option
                v-for="item in mediaActions"
                :key="item.action_type"
                :label="actionLabel(item.action_name, item.action_type)"
                :value="item.action_type"/>
            <el-option label="不回传" :value="noCallback"/>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  actionMapLinkActions,
  actionMapOptions,
  pageActionMap,
  removeActionMap,
  saveActionMap,
  searchActionMapLinks
} from '@/api/action-map'

const NO_CALLBACK = '__NO__'

export default {
  name: 'action_map',
  data() {
    return {
      pageNum: 1,
      pageSize: 10,
      total: 0,
      filter_down_channel_code: '',
      filter_up_channel_code: '',
      search_keyword: '',
      budgetOptions: [],
      mediaOptions: [],
      tableData: [],
      dialogVisible: false,
      isEdit: false,
      submitLoading: false,
      linkLoading: false,
      linkOptions: [],
      budgetActions: [],
      mediaActions: [],
      noCallback: NO_CALLBACK,
      form: this.emptyForm(),
      rules: {
        media_link_id: [{required: true, message: '请选择监测链接', trigger: 'change'}],
        source_action: [{required: true, message: '请选择预算行为', trigger: 'change'}],
        media_action: [{required: true, message: '请选择媒体行为', trigger: 'change'}]
      }
    }
  },
  created() {
    this.loadOptions()
    this.listActionMap()
  },
  methods: {
    emptyForm() {
      return {
        id: null,
        media_link_id: null,
        customer_id: '',
        budget_name: '',
        media_name: '',
        source_action: '',
        media_action: ''
      }
    },
    actionLabel(name, code) {
      if (!code) {
        return name || ''
      }
      return (name || code) + '（' + code + '）'
    },
    loadOptions() {
      actionMapOptions().then(res => {
        const data = res.data.data || {}
        this.budgetOptions = data.budgets || []
        this.mediaOptions = data.medias || []
      })
    },
    listActionMap() {
      pageActionMap({
        page_num: this.pageNum,
        page_size: this.pageSize,
        down_channel_code: this.filter_down_channel_code || '',
        up_channel_code: this.filter_up_channel_code || '',
        keyword: (this.search_keyword || '').trim()
      }).then(res => {
        const data = res.data.data
        if (data != null) {
          this.tableData = data.list || []
          this.total = data.total || 0
        }
      })
    },
    handleFilterChange() {
      this.pageNum = 1
      this.listActionMap()
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.pageNum = 1
      this.listActionMap()
    },
    searchLinks(keyword) {
      this.linkLoading = true
      searchActionMapLinks({
        keyword: keyword || '',
        media_link_id: this.form.media_link_id || undefined
      }).then(res => {
        this.linkOptions = res.data.data || []
      }).finally(() => {
        this.linkLoading = false
      })
    },
    handleLinkChange(mediaLinkId) {
      this.form.source_action = ''
      this.form.media_action = ''
      this.budgetActions = []
      this.mediaActions = []
      if (!mediaLinkId) {
        this.form.budget_name = ''
        this.form.media_name = ''
        this.form.customer_id = ''
        return
      }
      actionMapLinkActions({media_link_id: mediaLinkId}).then(res => {
        const data = res.data.data || {}
        this.form.budget_name = data.budget_name || ''
        this.form.media_name = data.media_name || ''
        if (!this.isEdit) {
          this.form.customer_id = data.customer_id || ''
        }
        this.budgetActions = data.budget_actions || []
        this.mediaActions = data.media_actions || []
      })
    },
    openAddDialog() {
      this.isEdit = false
      this.form = this.emptyForm()
      this.budgetActions = []
      this.mediaActions = []
      this.linkOptions = []
      this.dialogVisible = true
      this.searchLinks('')
    },
    openEditDialog(row) {
      this.isEdit = true
      this.form = {
        id: row.id,
        media_link_id: row.media_link_id,
        customer_id: row.customer_id || '',
        budget_name: row.budget_name,
        media_name: row.media_name,
        source_action: row.source_action,
        media_action: row.callback === 0 ? NO_CALLBACK : row.target_action
      }
      this.linkOptions = [{
        media_link_id: row.media_link_id,
        label: row.label
      }]
      this.dialogVisible = true
      actionMapLinkActions({media_link_id: row.media_link_id}).then(res => {
        const data = res.data.data || {}
        this.form.budget_name = data.budget_name || row.budget_name
        this.form.media_name = data.media_name || row.media_name
        this.budgetActions = data.budget_actions || []
        this.mediaActions = data.media_actions || []
      })
    },
    closeDialog() {
      this.dialogVisible = false
    },
    handleSubmit() {
      this.$refs.formRef.validate(valid => {
        if (!valid) {
          return
        }
        const noCallback = this.form.media_action === NO_CALLBACK
        this.submitLoading = true
        saveActionMap({
          id: this.form.id,
          media_link_id: this.form.media_link_id,
          customer_id: (this.form.customer_id || '').trim(),
          source_action: this.form.source_action,
          target_action: noCallback ? '' : this.form.media_action,
          callback: noCallback ? 0 : 1
        }).then(res => {
          if (res.data.code === 0) {
            this.dialogVisible = false
            this.listActionMap()
          } else {
            this.$message.error(res.data.message || '保存失败')
          }
        }).finally(() => {
          this.submitLoading = false
        })
      })
    },
    handleRemove(row) {
      removeActionMap(row.id).then(res => {
        if (res.data.code === 0) {
          this.listActionMap()
        } else {
          this.$message.error(res.data.message || '删除失败')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.ad-data-list-content {
  display: flex;
}

.ad-data-list {
  width: 100%;
  background: #fff;
  border-radius: 8px;
  padding: 20px 24px 16px;
}

.ad-data-list-header {
  font-weight: 700;
  font-size: 28px;
  line-height: 40px;
  color: #1f2329;
  letter-spacing: 0.5px;
  padding-bottom: 16px;
}

.pick-form-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 8px;
  padding: 12px 16px;
  background: #f7f8fa;
  border-radius: 6px;
}

.pick-form-item {
  margin-right: 16px;
  margin-bottom: 0;
}

.filter-select {
  width: 180px;
}

.adv-link-search {
  width: 280px;
}

.page-wrapper {
  margin-top: 16px;
  width: 100%;
  display: flex;
  justify-content: flex-end;
}

.adv-media-table {
  margin-top: 12px;

  ::v-deep th {
    background: #f5f7fa;
    color: #1f2329;
    font-weight: 600;
  }

  ::v-deep .cell {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
