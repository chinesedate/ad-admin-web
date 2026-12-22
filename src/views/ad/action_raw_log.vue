<template>
  <div class="ad-data-wrapper">
    <div class="ad-data-list-content">
      <div class="ad-data-list">
        <div class="ad-data-list-header">
          <span>回传日志</span>
          <el-button type="primary" size="small" plain @click="showColumnSelector = !showColumnSelector">列设置</el-button>
        </div>
        <div v-show="showColumnSelector" class="column-selector-panel">
          <el-checkbox-group v-model="visibleColumnProps" @change="handleColumnChange">
            <el-checkbox
                v-for="col in columnList"
                :key="col.prop"
                :label="col.prop"
                style="display: inline-flex; margin-right: 16px; padding: 4px 0;">
              {{ col.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <el-form :inline="true" class="pick-form-inline">
          <el-form-item class="pick-form-item" label="日期">
            <el-date-picker
                v-model="ad_day"
                type="date"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                placeholder="选择日期"
                @change="handleDateChange"
                style="width: 160px"/>
          </el-form-item>
          <el-form-item class="pick-form-item" label="预算">
            <el-select v-model="budget_code" clearable filterable placeholder="全部预算" style="width: 180px" @change="handleFilterChange">
              <el-option
                  v-for="item in budget_options"
                  :key="item.channel_code"
                  :label="item.channel_name"
                  :value="item.channel_code"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="渠道号">
            <el-select v-model="channel_id" clearable filterable placeholder="全部渠道" style="width: 180px" @change="handleFilterChange">
              <el-option v-for="item in channel_options" :key="item" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="客户ID">
            <el-select
                v-model="customer_id"
                clearable
                filterable
                remote
                allow-create
                default-first-option
                placeholder="客户ID"
                style="width: 150px"
                :remote-method="query => searchFieldOptions('customer_id', query)"
                @visible-change="visible => handleOptionVisible('customer_id', visible)"
                @change="handleFilterChange">
              <el-option v-for="item in customer_options" :key="item" :label="item" :value="item"/>
              <el-option v-if="optionState.customer_id.hasMore" disabled value="__more_customer_id" label="下拉加载更多"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="应用ID">
            <el-select
                v-model="app_id"
                clearable
                filterable
                remote
                allow-create
                default-first-option
                placeholder="应用ID"
                style="width: 150px"
                :remote-method="query => searchFieldOptions('app_id', query)"
                @visible-change="visible => handleOptionVisible('app_id', visible)"
                @change="handleFilterChange">
              <el-option v-for="item in app_options" :key="item" :label="item" :value="item"/>
              <el-option v-if="optionState.app_id.hasMore" disabled value="__more_app_id" label="下拉加载更多"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="请求ID">
            <el-select
                v-model="request_id"
                clearable
                filterable
                remote
                allow-create
                default-first-option
                placeholder="请求ID"
                style="width: 200px"
                :remote-method="query => searchFieldOptions('request_id', query)"
                @visible-change="visible => handleOptionVisible('request_id', visible)"
                @change="handleFilterChange">
              <el-option v-for="item in request_options" :key="item" :label="item" :value="item"/>
              <el-option v-if="optionState.request_id.hasMore" disabled value="__more_request_id" label="下拉加载更多"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="设备ID">
            <el-select
                v-model="device_id"
                clearable
                filterable
                remote
                allow-create
                default-first-option
                placeholder="设备ID"
                style="width: 200px"
                :remote-method="query => searchFieldOptions('device_id', query)"
                @visible-change="visible => handleOptionVisible('device_id', visible)"
                @change="handleFilterChange">
              <el-option v-for="item in device_options" :key="item" :label="item" :value="item"/>
              <el-option v-if="optionState.device_id.hasMore" disabled value="__more_device_id" label="下拉加载更多"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="状态">
            <el-select v-model="action_status" clearable placeholder="全部" style="width: 130px" @change="handleFilterChange">
              <el-option label="成功" :value="0"/>
              <el-option label="匹配失败" :value="1"/>
              <el-option label="扣量" :value="2"/>
              <el-option label="失败" :value="-1"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="small" @click="handleFilterChange">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table :data="tableData" border stripe class="adv-media-table">
          <el-table-column v-if="isVisible('id')" prop="id" label="ID" width="80" align="center"/>
          <el-table-column v-if="isVisible('create_time')" prop="create_time" label="时间" min-width="160" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('media_name')" prop="media_name" label="媒体" min-width="100" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('budget_name')" prop="budget_name" label="预算" min-width="100" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('customer_id')" prop="customer_id" label="客户ID" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('app_id')" prop="app_id" label="应用ID" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('link_name')" prop="link_name" label="预算链接名称" min-width="140" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('request_id')" prop="request_id" label="请求ID" min-width="160" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('click_ip')" prop="click_ip" label="点击IP" min-width="180" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('device_label')" prop="device_label" label="设备ID" min-width="180" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('source_event_name')" prop="source_event_name" label="预算事件" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('event_name')" prop="event_name" label="媒体行为" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('action_status_name')" prop="action_status_name" label="状态" min-width="90" align="center">
            <template #default="scope">
              <el-tag size="mini" :type="statusTagType(scope.row.action_status)">{{ scope.row.action_status_name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('channel_id')" prop="channel_id" label="渠道预算" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('source_event_type')" prop="source_event_type" label="预算事件码" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('event_type')" prop="event_type" label="媒体行为码" min-width="110" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('result_code')" prop="result_code" label="状态码" min-width="90" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('result_msg')" prop="result_msg" label="返回错误" min-width="140" show-overflow-tooltip/>
          <el-table-column v-if="isVisible('callback_url')" label="原始回传URL" min-width="220" show-overflow-tooltip>
            <template #default="scope">
              <span class="msg-preview" @click="openUrl(scope.row)">{{ scope.row.callback_url || '查看' }}</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
            class="page-wrapper"
            background
            layout="total, sizes, prev, pager, next"
            :current-page="pageNum"
            :page-size="pageSize"
            :page-sizes="[20, 50, 100]"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"/>
        <el-dialog title="原始回传URL" :visible.sync="urlVisible" width="720px">
          <pre class="msg-body">{{ urlText }}</pre>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import {fetchActionRawLogOptions, fetchActionRawLogUrl, pageListActionRawLog} from '@/api/ad-data'

const COLUMN_LIST = [
  {prop: 'id', label: 'ID'},
  {prop: 'create_time', label: '时间'},
  {prop: 'media_name', label: '媒体'},
  {prop: 'budget_name', label: '预算'},
  {prop: 'customer_id', label: '客户ID'},
  {prop: 'app_id', label: '应用ID'},
  {prop: 'link_name', label: '预算链接名称'},
  {prop: 'request_id', label: '请求ID'},
  {prop: 'click_ip', label: '点击IP'},
  {prop: 'device_label', label: '设备ID'},
  {prop: 'source_event_name', label: '预算事件'},
  {prop: 'event_name', label: '媒体行为'},
  {prop: 'action_status_name', label: '状态'},
  {prop: 'channel_id', label: '渠道预算'},
  {prop: 'source_event_type', label: '预算事件码'},
  {prop: 'event_type', label: '媒体行为码'},
  {prop: 'result_code', label: '状态码'},
  {prop: 'result_msg', label: '返回错误'},
  {prop: 'callback_url', label: '原始回传URL'}
]

const DEFAULT_COLUMNS = [
  'id', 'create_time', 'media_name', 'budget_name', 'customer_id', 'app_id', 'link_name',
  'request_id', 'click_ip', 'device_label', 'source_event_name', 'event_name', 'action_status_name'
]

function today() {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default {
  name: 'action_raw_log',
  data() {
    return {
      ad_day: today(),
      budget_code: '',
      channel_id: '',
      customer_id: '',
      app_id: '',
      request_id: '',
      device_id: '',
      action_status: '',
      budget_options: [],
      channel_options: [],
      customer_options: [],
      app_options: [],
      request_options: [],
      device_options: [],
      optionState: {
        customer_id: {keyword: '', page: 1, hasMore: false, loading: false},
        app_id: {keyword: '', page: 1, hasMore: false, loading: false},
        request_id: {keyword: '', page: 1, hasMore: false, loading: false},
        device_id: {keyword: '', page: 1, hasMore: false, loading: false}
      },
      pageNum: 1,
      pageSize: 20,
      total: 0,
      tableData: [],
      showColumnSelector: false,
      columnList: COLUMN_LIST,
      visibleColumnProps: DEFAULT_COLUMNS.slice(),
      urlVisible: false,
      urlText: ''
    }
  },
  mounted() {
    this.loadOptions()
    this.loadList()
  },
  methods: {
    isVisible(prop) {
      return this.visibleColumnProps.indexOf(prop) >= 0
    },
    includeCallbackUrl() {
      return this.isVisible('callback_url') ? 1 : 0
    },
    handleFilterChange() {
      this.pageNum = 1
      this.loadOptions()
      this.loadList()
    },
    handleDateChange() {
      this.budget_code = ''
      this.channel_id = ''
      this.customer_id = ''
      this.app_id = ''
      this.request_id = ''
      this.device_id = ''
      this.action_status = ''
      this.pageNum = 1
      this.loadOptions()
      this.loadList()
    },
    handleColumnChange() {
      if (this.includeCallbackUrl()) {
        this.loadList()
      }
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.pageNum = 1
      this.loadList()
    },
    handlePageChange(page) {
      this.pageNum = page
      this.loadList()
    },
    statusTagType(status) {
      if (status === 0) {
        return 'success'
      }
      if (status === 2) {
        return 'warning'
      }
      return 'danger'
    },
    optionKey(field) {
      return {
        customer_id: 'customer_options',
        app_id: 'app_options',
        request_id: 'request_options',
        device_id: 'device_options'
      }[field]
    },
    optionQuery(field) {
      return {
        ad_day: this.ad_day,
        budget_code: this.budget_code || undefined,
        channel_id: this.channel_id || undefined,
        customer_id: this.customer_id || undefined,
        app_id: this.app_id || undefined,
        request_id: this.request_id || undefined,
        device_id: this.device_id || undefined,
        action_status: this.action_status === '' ? undefined : this.action_status,
        field: field,
        keyword: this.optionState[field].keyword || undefined,
        page_num: this.optionState[field].page,
        page_size: 20
      }
    },
    loadOptions() {
      if (!this.ad_day) {
        return
      }
      fetchActionRawLogOptions({
        ad_day: this.ad_day,
        budget_code: this.budget_code || undefined,
        channel_id: this.channel_id || undefined,
        customer_id: this.customer_id || undefined,
        app_id: this.app_id || undefined,
        request_id: this.request_id || undefined,
        device_id: this.device_id || undefined,
        action_status: this.action_status === '' ? undefined : this.action_status
      }).then(res => {
        const data = (res.data && res.data.data) || {}
        this.budget_options = data.budgets || []
        this.channel_options = data.channel_ids || []
      })
    },
    loadFieldOptions(field, reset) {
      if (!this.ad_day || !this.optionState[field]) {
        return
      }
      const state = this.optionState[field]
      if (state.loading) {
        return
      }
      if (reset) {
        state.page = 1
        state.hasMore = false
      }
      state.loading = true
      fetchActionRawLogOptions(this.optionQuery(field)).then(res => {
        const data = (res.data && res.data.data) || {}
        const values = data.values || []
        const key = this.optionKey(field)
        this[key] = reset ? values : this[key].concat(values.filter(item => this[key].indexOf(item) < 0))
        state.hasMore = !!data.has_more
        state.page = (data.page_num || state.page) + 1
      }).finally(() => {
        state.loading = false
      })
    },
    searchFieldOptions(field, keyword) {
      this.optionState[field].keyword = keyword || ''
      this.loadFieldOptions(field, true)
    },
    handleOptionVisible(field, visible) {
      if (!visible) {
        return
      }
      this.loadFieldOptions(field, true)
      this.$nextTick(() => {
        const wraps = document.querySelectorAll('.el-select-dropdown__wrap')
        const wrap = wraps[wraps.length - 1]
        if (!wrap || wrap.getAttribute('data-raw-log-field') === field) {
          return
        }
        wrap.setAttribute('data-raw-log-field', field)
        wrap.addEventListener('scroll', () => {
          if (wrap.scrollTop + wrap.clientHeight < wrap.scrollHeight - 8) {
            return
          }
          if (this.optionState[field].hasMore) {
            this.loadFieldOptions(field, false)
          }
        })
      })
    },
    loadList() {
      if (!this.ad_day) {
        this.$message.warning('请选择日期')
        return
      }
      pageListActionRawLog({
        page_num: this.pageNum,
        page_size: this.pageSize,
        include_callback_url: this.includeCallbackUrl(),
        query_param: {
          ad_day: this.ad_day,
          budget_code: this.budget_code || undefined,
          channel_id: this.channel_id || undefined,
          customer_id: this.customer_id || undefined,
          app_id: this.app_id || undefined,
          request_id: this.request_id || undefined,
          device_id: this.device_id || undefined,
          action_status: this.action_status === '' ? undefined : this.action_status
        }
      }).then(res => {
        const data = res.data.data
        if (data != null) {
          this.tableData = data.list || []
          this.total = data.total || 0
        }
      })
    },
    openUrl(row) {
      if (row.callback_url) {
        this.urlText = row.callback_url
        this.urlVisible = true
        return
      }
      fetchActionRawLogUrl({id: row.id, ad_day: this.ad_day}).then(res => {
        const data = (res.data && res.data.data) || {}
        this.urlText = data.callback_url || ''
        this.urlVisible = true
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.ad-data-list-header {
  font-weight: 600;
  font-size: 24px;
  line-height: 40px;
  color: #212121;
  padding-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.column-selector-panel {
  margin-bottom: 12px;
}

.page-wrapper {
  margin-top: 20px;
  width: 100%;
  display: flex;
  justify-content: center;
}

.pick-form-inline {
  padding: 0 10px;
}

.pick-form-item {
  padding-right: 30px;
}

.adv-media-table {
  width: 100%;
}

.msg-preview {
  color: #409EFF;
  cursor: pointer;
}

.msg-body {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 480px;
  overflow: auto;
}
</style>
