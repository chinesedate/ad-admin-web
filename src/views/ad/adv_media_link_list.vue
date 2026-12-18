<template>
  <div class="ad-data-wrapper">
    <div class="ad-data-list-content">
      <div class="ad-data-list">
        <div class="ad-data-list-header">媒体链接</div>
        <el-form :inline="true" class="pick-form-inline">
          <el-form-item class="pick-form-item" label="广告主">
            <el-select
              v-model="filter_adv_channel_code"
              filterable
              clearable
              placeholder="全部"
              @change="handleFilterChange">
              <el-option
                v-for="item in channel_adv_code_list"
                :key="item.value"
                :label="item.label"
                :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="媒体">
            <el-select
              v-model="filter_media_channel_code"
              filterable
              clearable
              placeholder="全部"
              @change="handleFilterChange">
              <el-option
                v-for="item in channel_media_code_list"
                :key="item.value"
                :label="item.label"
                :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="搜索">
            <el-input
              class="adv-link-search"
              clearable
              placeholder="应用 / 渠道ID / 客户ID"
              @input="handleFilterChange"
              prefix-icon="el-icon-search"
              v-model="search_keyword"/>
          </el-form-item>
          <el-form-item class="pick-form-item">
            <el-button v-permission="'media_link:edit'" type="primary" @click="openAddDialog">添加</el-button>
          </el-form-item>
        </el-form>
        <el-table
          :data="tableData"
          row-key="id"
          stripe
          class="adv-media-table"
          style="width: 100%">
          <el-table-column type="expand">
            <template #default="scope">
              <div class="param-value-panel" v-if="scope.row.param_values && scope.row.param_values.length">
                <div class="expand-section-title">回调参数</div>
                <div
                  v-for="item in scope.row.param_values"
                  :key="item.param_name"
                  class="param-value-item">
                  <span class="param-value-name">{{ item.param_name }}</span>
                  <span class="param-value-text">{{ item.param_value || '—' }}</span>
                </div>
              </div>
              <div v-else class="param-value-empty">暂无回调参数</div>
              <div class="expand-link-block">
                <div class="expand-link-row"><span class="expand-link-label">点击监测：</span>{{ scope.row.click_link || '—' }}</div>
                <div v-if="scope.row.show_link" class="expand-link-row">
                  <span class="expand-link-label">曝光监测：</span>{{ scope.row.show_link }}
                </div>
                <div v-if="scope.row.extra_info" class="expand-link-row">
                  <span class="expand-link-label">备注：</span>{{ scope.row.extra_info }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="id" label="ID" min-width="70" align="center"/>
          <el-table-column prop="adv_channel_name" label="广告主" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="app_name" label="应用" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="channel_name" label="媒体" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="channel_id" label="渠道ID" min-width="110" show-overflow-tooltip/>
          <el-table-column prop="customer_id" label="客户ID" min-width="90" show-overflow-tooltip/>
          <el-table-column label="投放状态" min-width="140">
            <template #default="scope">
              <el-tag
                v-if="deliveryStatusText(scope.row)"
                size="mini"
                :type="scope.row.is_debug === 1 ? 'warning' : 'success'">
                {{ deliveryStatusText(scope.row) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="app_id" label="应用ID" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="conversion_rate_label" label="回调配置" min-width="120" show-overflow-tooltip/>
          <el-table-column prop="create_time" label="创建时间" min-width="150" show-overflow-tooltip/>
          <el-table-column prop="update_time" label="修改时间" min-width="150" show-overflow-tooltip/>
          <el-table-column label="操作" width="210" align="center" class-name="adv-media-op-col">
            <template #default="scope">
              <el-tooltip content="监测" placement="top">
                <el-button type="success" size="mini" icon="el-icon-view" circle class="adv-link-operate-button" @click="openMonitorDialog(scope.row)"/>
              </el-tooltip>
              <el-tooltip content="广告主链接" placement="top">
                <el-button type="primary" size="mini" icon="el-icon-link" circle class="adv-link-operate-button" @click="goAdvLinkDetail(scope.row)"/>
              </el-tooltip>
              <el-tooltip v-if="isDebugMedia(scope.row.channel_code)" v-permission="'media_debug'" content="联调" placement="top">
                <el-button type="warning" size="mini" icon="el-icon-s-promotion" circle class="adv-link-operate-button" @click="goDebug(scope.row)"/>
              </el-tooltip>
              <el-tooltip v-permission="'media_link:edit'" content="编辑" placement="top">
                <el-button type="primary" size="mini" icon="el-icon-edit" circle class="adv-link-operate-button" @click="openEditDialog(scope.row)"/>
              </el-tooltip>
              <el-popconfirm v-permission="'media_link:edit'" title="确定删除吗？" @confirm="handleRemove(scope.row)">
                <template #reference>
                  <el-tooltip content="删除" placement="top">
                    <el-button type="danger" size="mini" icon="el-icon-delete" circle class="adv-link-operate-button"/>
                  </el-tooltip>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <div class="page-wrapper">
          <el-pagination
            class="page-pagination"
            background
            :hide-on-single-page="true"
            :current-page.sync="pageNum"
            :page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"/>
        </div>
      </div>
    </div>

    <el-dialog
      :title="isEdit ? '编辑媒体链接' : '添加媒体链接'"
      :visible.sync="dialogVisible"
      width="800px"
      :close-on-click-modal="false"
      @close="closeDialog">
      <el-form ref="formRef" :model="form" :rules="formRules" :validate-on-rule-change="false" label-width="150px">
        <el-form-item v-if="!isEdit" key="adv-link" label="预算链接：" prop="adv_link_id">
          <el-select
            v-model="form.adv_link_id"
            filterable
            placeholder="请选择广告主链接"
            @change="handleAdvLinkChange">
            <el-option
              v-for="item in adv_link_options"
              :key="item.value"
              :label="item.label"
              :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item v-if="!isEdit" key="media-channel" label="媒体渠道：" prop="channel_code">
          <el-select
            v-model="form.channel_code"
            filterable
            placeholder="请选择媒体"
            @change="handleMediaChannelChange">
            <el-option
              v-for="item in add_media_channel_list"
              :key="item.value"
              :label="item.label"
              :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item v-if="isEdit" key="media-name" label="媒体：">
          <span>{{ form.channel_name || form.channel_code || '—' }}</span>
        </el-form-item>
        <el-form-item v-if="linkParamHint.length" label="参数字典：">
          <div class="link-param-hint">
            <el-tag
              v-for="item in linkParamHint"
              :key="item.param_name"
              size="small"
              class="link-param-tag"
              :type="Number(item.param_required) === 0 ? 'danger' : 'info'">
              {{ mediaParamTagText(item) }}
            </el-tag>
          </div>
        </el-form-item>
        <el-form-item
          v-for="item in linkParamFields"
          :key="form.id + '-' + item.param_name"
          :label="item.param_name + '：'"
          :required="Number(item.param_required) === 0">
          <el-input
            v-model="item.param_value"
            maxlength="500"
            :style="mediaParamInputStyle(item.param_name)"
            :placeholder="mediaParamInputPlaceholder(item.param_name, form.channel_code)"/>
        </el-form-item>
        <el-form-item v-if="isEdit && isDebugMedia(form.channel_code)" label="投放状态：">
          <el-radio-group v-model="form.is_debug">
            <el-radio :label="1">联调</el-radio>
            <el-radio :label="0">正式</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="回调率：" prop="conversion_rate">
          <div class="conversion-rate-row">
            <el-input-number
              v-model="form.conversion_rate"
              :min="0"
              :max="100"
              :precision="0"
              style="width: 180px"/>
            <span class="conversion-rate-suffix">%</span>
            <el-tag
              v-for="item in media_conversion_rate_list"
              :key="item"
              size="small"
              type="primary"
              class="rate-quick-tag"
              @click="form.conversion_rate = item">
              {{ item }}%
            </el-tag>
          </div>
        </el-form-item>
        <el-form-item label="保底回调" prop="rate_min_limit">
          <el-radio-group v-model="form.rate_min_limit">
            <el-radio :label="false">关闭</el-radio>
            <el-radio :label="true">开启</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="form.rate_min_limit === true"
          label="保底数量"
          prop="rate_min_limit_num">
          <el-input-number
            v-model="form.rate_min_limit_num"
            :min="1"
            :max="10"
            placeholder="请输入保底回调数量"/>
        </el-form-item>
        <el-form-item label="备注：" prop="extra_info">
          <el-input
            v-model="form.extra_info"
            type="textarea"
            :rows="2"
            maxlength="2000"
            show-word-limit
            style="width: 460px"
            placeholder="选填"/>
        </el-form-item>
      </el-form>
      <div class="action-map-block">
        <div class="action-map-title">回传映射</div>
        <div v-if="isEdit" class="action-map-meta">
          渠道 {{ form.channel_id }}
          / 应用 {{ form.app_id }}
          / 客户 {{ form.customer_id || '兜底' }}
        </div>
        <div v-if="mapHint" class="action-map-hint">{{ mapHint }}</div>
        <template v-else>
          <el-table :data="mapRows" size="mini" empty-text="暂无映射">
            <el-table-column label="预算行为" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.source_action" filterable size="mini" placeholder="预算行为" style="width: 100%">
                  <el-option
                    v-for="item in budgetActions"
                    :key="item.action_type"
                    :label="actionLabel(item.action_name, item.action_type)"
                    :value="item.action_type"/>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="媒体行为" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.media_action" filterable size="mini" placeholder="媒体行为" style="width: 100%">
                  <el-option
                    v-for="item in mediaActions"
                    :key="item.action_type"
                    :label="actionLabel(item.action_name, item.action_type)"
                    :value="item.action_type"/>
                  <el-option label="不回传" :value="noCallback"/>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="scope">
                <el-button type="text" @click="mapRows.splice(scope.$index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button class="action-map-add" plain @click="addMapRow">+ 添加映射</el-button>
        </template>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</el-button>
      </span>
    </el-dialog>

    <el-dialog
      title="监测链接"
      :visible.sync="monitorDialogVisible"
      width="720px"
      :close-on-click-modal="false"
      @close="closeMonitorDialog">
      <div v-if="monitorRow" class="monitor-dialog-body">
        <div class="monitor-dialog-header">
          <div class="monitor-dialog-title">
            {{ monitorDialogTitle }}
          </div>
          <el-button
            type="primary"
            size="small"
            :loading="copyAllLoading"
            @click="copyAllMonitorContent">
            复制
          </el-button>
        </div>
        <div
          v-for="item in monitorLinkItems"
          :key="item.key"
          class="monitor-link-block">
          <div class="monitor-link-label">{{ item.label }}：</div>
          <div class="monitor-link-text">{{ item.value || '—' }}</div>
        </div>
        <div v-if="monitorRemark" class="monitor-link-block">
          <div class="monitor-link-label">备注：</div>
          <div class="monitor-link-text">{{ monitorRemark }}</div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="monitorDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="monitorDialogVisible = false">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import {
    addMediaLink,
    fetchAdChannelCodeList,
    fetchMediaLinkParam,
    pageListAdLink,
    pageListAdvMedia,
    pageListMediaLink,
    removeMediaLink,
    updateMediaLink
  } from '@/api/ad-data'
  import {listMediaLinkActionMap, saveMediaLinkActionMap} from '@/api/action-map'

  const NO_CALLBACK = '__NO__'

  const MEDIA_AUTO_PARAM_NAMES = ['channel_id', 'customer_id', 'app_id', 'rz_ch', 'CH']
  const DEBUG_MEDIA_CODES = ['mi4', 'honor', 'baidu', 'baidu2', 'huawei', 'youku', 'sina']
  const MEDIA_PARAM_COMMENT = {
    capital_id: '资产id',
    carrier_id: '载体id',
    secret_key: '秘钥',
    owner_id: '广告主id',
    api_id: '接口id',
    api_key: '接口密钥',
    src_id: '事件源id',
    pkg: '包名',
    access_token: '授权令牌',
    cnv_id: '转化id',
    token: '令牌',
    app_key: '应用标识',
    client_id: '客户id',
    corp_id: '广告主标识',
    adv_id: '广告主id',
    customer_id: '客户id'
  }

  // 参数字典展示顺序：adv_id 排在 src_id 上面
  function sortMediaParams(params) {
    const list = (params || []).slice()
    const advIndex = list.findIndex(item => item.param_name === 'adv_id')
    const srcIndex = list.findIndex(item => item.param_name === 'src_id')
    if (advIndex < 0 || srcIndex < 0 || advIndex < srcIndex) {
      return list
    }
    const [advParam] = list.splice(advIndex, 1)
    list.splice(list.findIndex(item => item.param_name === 'src_id'), 0, advParam)
    return list
  }

  export default {
    name: 'adv_media_link_list',
    data() {
      return {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        search_keyword: '',
        filter_adv_channel_code: '',
        filter_media_channel_code: '',
        tableData: [],
        channel_adv_code_list: [],
        channel_media_code_list: [],
        adv_link_options: [],
        add_media_channel_list: [],
        selected_adv_channel_code: '',
        linkParamHint: [],
        linkParamFields: [],
        media_conversion_rate_list: [40, 50, 60, 70, 80],
        mapHint: '',
        mapRows: [],
        budgetActions: [],
        mediaActions: [],
        noCallback: NO_CALLBACK,
        dialogVisible: false,
        monitorDialogVisible: false,
        monitorRow: null,
        copyAllLoading: false,
        isEdit: false,
        submitLoading: false,
        form: {
          id: null,
          adv_link_id: null,
          channel_code: '',
          channel_name: '',
          conversion_rate: 80,
          rate_min_limit: false,
          rate_min_limit_num: 1,
          extra_info: '',
          is_debug: 1
        }
      }
    },
    mounted() {
      this.loadAdvertiserChannels()
      this.loadMediaChannels()
      this.loadAdvLinkOptions()
      this.listMediaLinks()
    },
    computed: {
      formRules() {
        const rules = {
          conversion_rate: [{required: true, message: '请填写回调率', trigger: 'change'}]
        }
        if (!this.isEdit) {
          rules.adv_link_id = [{required: true, message: '请选择预算链接', trigger: 'change'}]
          rules.channel_code = [{required: true, message: '请选择媒体渠道', trigger: 'change'}]
        }
        return rules
      },
      monitorDialogTitle() {
        if (!this.monitorRow) {
          return ''
        }
        const parts = [
          this.monitorRow.app_name,
          this.monitorRow.channel_name
        ].filter(Boolean)
        return parts.length ? parts.join(' · ') : `媒体链接 #${this.monitorRow.id}`
      },
      monitorRemark() {
        return ((this.monitorRow && this.monitorRow.extra_info) || '').trim()
      },
      monitorLinkItems() {
        if (!this.monitorRow) {
          return []
        }
        const row = this.monitorRow
        const deliveryLink = (row.download_link || '').trim()
        const deliveryLabel = this.isDeeplink(deliveryLink) ? 'Deeplink 链接' : '投放链接'
        return [
          {key: 'show', label: '曝光监测链接', value: (row.show_link || '').trim()},
          {key: 'click', label: '点击监测链接', value: (row.click_link || '').trim()},
          {key: 'delivery', label: deliveryLabel, value: deliveryLink}
        ]
      }
    },
    methods: {
      isDeeplink(url) {
        if (!url) {
          return false
        }
        const lower = url.toLowerCase()
        if (lower.startsWith('http://') || lower.startsWith('https://')) {
          return false
        }
        return url.includes('://')
      },
      mediaParamTagText(item) {
        const comment = MEDIA_PARAM_COMMENT[item.param_name]
        const name = comment ? item.param_name + '（' + comment + '）' : item.param_name
        return name + (Number(item.param_required) === 0 ? '（必填）' : '')
      },
      mediaParamInputStyle(paramName) {
        if (MEDIA_PARAM_COMMENT[paramName]) {
          return {width: '460px'}
        }
        return null
      },
      mediaParamInputPlaceholder(paramName, channelCode) {
        // 小米4：客户ID（小米账户ID）需手填，用于区分同一预算链接的多个客户
        if (paramName === 'customer_id' && channelCode === 'mi4') {
          return '请输入小米账户ID，用于区分同一预算链接的多个客户'
        }
        if (MEDIA_AUTO_PARAM_NAMES.includes(paramName)) {
          return '留空则根据生成的链接自动填充'
        }
        return '请输入回调参数值'
      },
      buildParamFields(paramList, existingValues) {
        const valueMap = {}
        for (const item of existingValues || []) {
          valueMap[item.param_name] = item.param_value || ''
        }
        return (paramList || []).map(item => ({
          param_name: item.param_name,
          param_required: Number(item.param_required),
          param_value: valueMap[item.param_name] || ''
        }))
      },
      loadLinkParamFields(channelCode, existingValues) {
        if (!channelCode) {
          this.linkParamHint = []
          this.linkParamFields = []
          return
        }
        fetchMediaLinkParam(channelCode).then(res => {
          const data = res.data.data
          const params = sortMediaParams((data && data.params) ? data.params.filter(item => Number(item.is_active) === 0) : [])
          this.linkParamHint = params
          this.linkParamFields = this.buildParamFields(params, existingValues)
        }).catch(() => {
          this.linkParamHint = []
          this.linkParamFields = []
        })
      },
      normalizeMediaParamValue(paramName, value) {
        const text = (value || '').trim()
        if (MEDIA_PARAM_COMMENT[paramName]) {
          return text.replace(/\s+/g, '')
        }
        return text
      },
      buildMediaLinkParamValues() {
        return (this.linkParamFields || [])
          .map(item => ({
            param_name: (item.param_name || '').trim(),
            param_value: this.normalizeMediaParamValue(item.param_name, item.param_value)
          }))
          .filter(item => item.param_name && item.param_value)
      },
      firstMissingRequiredParam(fields) {
        for (const item of fields || []) {
          if (Number(item.param_required) !== 0) {
            continue
          }
          if (!this.normalizeMediaParamValue(item.param_name, item.param_value)) {
            return item.param_name
          }
        }
        return ''
      },
      formatConversionRateLabel(row) {
        const conversionRate = row.conversion_rate
        const rateMinLimit = row.rate_min_limit
        const rateMinLimitNum = row.rate_min_limit_num
        if (rateMinLimit) {
          return `${conversionRate}% 保底 ${rateMinLimitNum}`
        }
        return `${conversionRate}%`
      },
      handleFilterChange() {
        this.pageNum = 1
        this.listMediaLinks()
      },
      handlePageChange(page) {
        this.pageNum = page
        this.listMediaLinks()
      },
      handleSizeChange(size) {
        this.pageSize = size
        this.pageNum = 1
        this.listMediaLinks()
      },
      loadAdvertiserChannels() {
        pageListAdvMedia({
          page_num: 1,
          page_size: 500,
          query_param: {up_down_type: 1}
        }).then(res => {
          const list = (res.data.data && res.data.data.list) || []
          this.channel_adv_code_list = list.map(item => ({
            value: item.channel_code,
            label: item.channel_name
          }))
        })
      },
      loadMediaChannels() {
        pageListAdvMedia({
          page_num: 1,
          page_size: 500,
          query_param: {up_down_type: 0}
        }).then(res => {
          const list = (res.data.data && res.data.data.list) || []
          this.channel_media_code_list = list.map(item => ({
            value: item.channel_code,
            label: item.channel_name
          }))
        })
      },
      loadAdvLinkOptions() {
        pageListAdLink({
          page_num: 1,
          page_size: 500,
          query_param: {}
        }).then(res => {
          const list = (res.data.data && res.data.data.list) || []
          this.adv_link_options = list.map(item => ({
            value: item.id,
            label: `${item.channel_name || item.channel_code} / ${item.app_name || ''} (#${item.id})`,
            channel_code: item.channel_code
          }))
        })
      },
      loadAddMediaChannels(advChannelCode) {
        this.add_media_channel_list = []
        if (!advChannelCode) {
          return
        }
        fetchAdChannelCodeList({
          up_down_type: 0,
          channel_adv_code: advChannelCode
        }).then(res => {
          const list = res.data.data || []
          this.add_media_channel_list = list.map(item => ({
            value: item.channel_code,
            label: item.channel_name
          }))
        })
      },
      listMediaLinks() {
        pageListMediaLink({
          page_num: this.pageNum,
          page_size: this.pageSize,
          query_param: {
            adv_channel_code: this.filter_adv_channel_code || undefined,
            channel_code: this.filter_media_channel_code || undefined,
            keyword: this.search_keyword || undefined
          }
        }).then(res => {
          const data = res.data.data
          if (data != null) {
            this.tableData = (data.list || []).map(row => ({
              ...row,
              param_values: sortMediaParams(row.param_values),
              conversion_rate_label: this.formatConversionRateLabel(row)
            }))
            this.total = data.total || 0
          }
        })
      },
      resetForm() {
        this.form = {
          id: null,
          adv_link_id: null,
          channel_code: '',
          channel_name: '',
          conversion_rate: 80,
          rate_min_limit: false,
          rate_min_limit_num: 1,
          extra_info: '',
          is_debug: 1,
          channel_id: '',
          app_id: '',
          customer_id: ''
        }
        this.selected_adv_channel_code = ''
        this.add_media_channel_list = []
        this.linkParamHint = []
        this.linkParamFields = []
        this.mapHint = ''
        this.mapRows = []
        this.budgetActions = []
        this.mediaActions = []
      },
      openAddDialog() {
        this.isEdit = false
        this.resetForm()
        this.dialogVisible = true
        this.loadMediaLinkMaps()
        this.$nextTick(() => {
          if (this.$refs.formRef) {
            this.$refs.formRef.clearValidate()
          }
        })
      },
      openEditDialog(row) {
        this.isEdit = true
        this.form = {
          id: row.id,
          adv_link_id: row.adv_link_id,
          channel_code: row.channel_code,
          channel_name: row.channel_name,
          conversion_rate: row.conversion_rate,
          rate_min_limit: row.rate_min_limit,
          rate_min_limit_num: row.rate_min_limit_num,
          extra_info: row.extra_info || '',
          is_debug: row.is_debug === 1 ? 1 : 0,
          channel_id: row.channel_id || '',
          app_id: row.app_id || '',
          customer_id: row.customer_id || ''
        }
        this.loadLinkParamFields(row.channel_code, row.param_values || [])
        this.loadMediaLinkMaps()
        this.dialogVisible = true
        this.$nextTick(() => {
          if (this.$refs.formRef) {
            this.$refs.formRef.clearValidate()
          }
        })
      },
      closeDialog() {
        this.dialogVisible = false
        this.resetForm()
      },
      handleAdvLinkChange(advLinkId) {
        this.form.channel_code = ''
        this.linkParamHint = []
        this.linkParamFields = []
        const selected = this.adv_link_options.find(item => item.value === advLinkId)
        this.selected_adv_channel_code = selected ? selected.channel_code : ''
        this.loadAddMediaChannels(this.selected_adv_channel_code)
        this.loadMediaLinkMaps()
      },
      handleMediaChannelChange(channelCode) {
        this.loadLinkParamFields(channelCode, [])
        if (this.isDebugMedia(channelCode)) {
          this.form.is_debug = 1
        }
        this.loadMediaLinkMaps()
      },
      actionLabel(name, code) {
        if (!code) {
          return name || ''
        }
        return (name || code) + '（' + code + '）'
      },
      addMapRow() {
        this.mapRows.push({source_action: '', media_action: ''})
      },
      loadMediaLinkMaps() {
        this.mapHint = ''
        this.mapRows = []
        this.budgetActions = []
        this.mediaActions = []
        if (!this.isEdit && (!this.form.adv_link_id || !this.form.channel_code)) {
          this.mapHint = '请先选择预算链接和媒体渠道'
          return
        }
        const query = this.isEdit
          ? {media_link_id: this.form.id}
          : {adv_link_id: this.form.adv_link_id, media_channel_code: this.form.channel_code}
        listMediaLinkActionMap(query).then(res => {
          const data = (res.data && res.data.data) || {}
          this.budgetActions = data.budget_actions || []
          this.mediaActions = data.media_actions || []
          this.mapRows = (data.rows || []).map(row => ({
            source_action: row.source_action,
            media_action: row.callback === 0 ? NO_CALLBACK : row.target_action
          }))
          if (!this.budgetActions.length && !this.mediaActions.length) {
            this.mapHint = '转化配置里还没有可选行为'
          }
        }).catch(err => {
          this.mapHint = err.message || '没有可配置的回传行为'
        })
      },
      mapRowsReady() {
        if (this.mapHint) {
          return true
        }
        const seen = {}
        for (const row of this.mapRows) {
          if (!row.source_action || !row.media_action) {
            this.$message.warning('请把回传映射填完整')
            return false
          }
          if (seen[row.source_action]) {
            this.$message.warning('同一预算行为只能配一条')
            return false
          }
          seen[row.source_action] = true
        }
        return true
      },
      isDebugMedia(channelCode) {
        return DEBUG_MEDIA_CODES.indexOf(channelCode) >= 0
      },
      deliveryStatusText(row) {
        if (!this.isDebugMedia(row.channel_code)) {
          return ''
        }
        if (row.is_debug === 1 && row.debug_events) {
          return '联调 · 自动回传'
        }
        return row.is_debug === 1 ? '联调' : '正式'
      },
      goDebug(row) {
        this.$router.push('/adv_media_link_debug/' + row.id)
      },
      handleSubmit(forceDebugOff) {
        const force = forceDebugOff === true
        this.$refs.formRef.validate(valid => {
          if (!valid) {
            return
          }
          const missingParam = this.firstMissingRequiredParam(this.linkParamFields)
          if (missingParam) {
            const label = MEDIA_PARAM_COMMENT[missingParam]
              ? missingParam + '（' + MEDIA_PARAM_COMMENT[missingParam] + '）'
              : missingParam
            this.$message.warning('请填写必填参数：' + label)
            return
          }
          if (!this.mapRowsReady()) {
            return
          }
          this.submitLoading = true
          const payload = {
            conversion_rate: this.form.conversion_rate,
            rate_min_limit: this.form.rate_min_limit,
            rate_min_limit_num: this.form.rate_min_limit_num,
            extra_info: this.form.extra_info,
            param_values: this.buildMediaLinkParamValues()
          }
          if (this.isDebugMedia(this.form.channel_code)) {
            payload.is_debug = this.form.is_debug
            if (force) {
              payload.force_debug_off = true
            }
          }
          const request = this.isEdit
            ? updateMediaLink({id: this.form.id, ...payload})
            : addMediaLink({
              adv_link_id: this.form.adv_link_id,
              channel_code: this.form.channel_code,
              ...payload
            })
          request.then(res => {
            const saved = (res.data && res.data.data) || {}
            const skipMap = !!this.mapHint || (!this.isEdit && this.mapRows.length === 0)
            if (skipMap) {
              this.$message.success('保存成功')
              this.closeDialog()
              this.listMediaLinks()
              return
            }
            const channelId = this.isEdit ? this.form.channel_id : (saved.channel_id || '')
            const appId = this.isEdit ? this.form.app_id : (saved.app_id || '')
            const customerId = this.isEdit ? (this.form.customer_id || '') : (saved.customer_id || '')
            const editing = this.isEdit
            return saveMediaLinkActionMap({
              channel_id: channelId,
              app_id: appId,
              customer_id: customerId,
              rows: this.mapRows.map(row => ({
                source_action: row.source_action,
                target_action: row.media_action === NO_CALLBACK ? '' : row.media_action,
                callback: row.media_action === NO_CALLBACK ? 0 : 1
              }))
            }).then(() => {
              this.$message.success('保存成功')
              this.closeDialog()
              this.listMediaLinks()
            }).catch(err => {
              this.$message.error(err.message || '回传映射保存失败')
              if (!editing) {
                this.closeDialog()
                this.listMediaLinks()
              }
            })
          }).catch(err => {
            if (err.code === 10020) {
              this.$confirm('尚未有成功的联调回传，仍要改成正式投放吗？', '切换正式投放', {
                confirmButtonText: '确认切换',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
                this.handleSubmit(true)
              }).catch(() => {})
              return
            }
            this.$message.error(err.message || '保存失败')
          }).finally(() => {
            this.submitLoading = false
          })
        })
      },
      handleRemove(row) {
        removeMediaLink(row.id).then(() => {
          this.$message.success('删除成功')
          this.listMediaLinks()
        })
      },
      goAdvLinkDetail(row) {
        if (row.adv_link_id) {
          this.$router.push(`/ad_link/${row.adv_link_id}`)
        }
      },
      openMonitorDialog(row) {
        this.monitorRow = {...row}
        this.monitorDialogVisible = true
      },
      closeMonitorDialog() {
        this.monitorRow = null
        this.copyAllLoading = false
      },
      buildMonitorCopyText() {
        const lines = [`投放名称：${this.monitorDialogTitle}`]
        for (const item of this.monitorLinkItems) {
          lines.push(`${item.label}：${item.value || '—'}`)
        }
        const remark = this.monitorRemark
        if (remark) {
          lines.push(`备注：${remark}`)
        }
        return lines.join('\n')
      },
      copyAllMonitorContent() {
        const text = this.buildMonitorCopyText()
        this.copyAllLoading = true
        this.copyToClipboard(text).then(() => {
          this.$message.success('复制成功')
        }).catch(() => {
          this.$message.error('复制失败，请重试')
        }).finally(() => {
          this.copyAllLoading = false
        })
      },
      copyToClipboard(text) {
        return new Promise((resolve, reject) => {
          if (!text) {
            reject(new Error('empty'))
            return
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(resolve).catch(reject)
            return
          }
          const textarea = document.createElement('textarea')
          textarea.value = text
          textarea.style.position = 'fixed'
          textarea.style.top = '-9999px'
          textarea.style.left = '-9999px'
          document.body.appendChild(textarea)
          textarea.select()
          try {
            if (document.execCommand('copy')) {
              resolve()
            } else {
              reject(new Error('copy failed'))
            }
          } catch (err) {
            reject(err)
          } finally {
            document.body.removeChild(textarea)
          }
        })
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ad-data-list-header {
    font-weight: 600;
    line-height: 40px;
    color: #212121;
    padding-bottom: 20px;
  }

  .pick-form-inline {
    padding: 0 10px;
  }

  .pick-form-item {
    padding-right: 30px;
  }

  .page-wrapper {
    margin-top: 20px;
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .adv-link-operate-button {
    margin-left: 4px;
  }

  ::v-deep .adv-media-op-col .cell {
    white-space: nowrap;
  }

  .link-param-hint {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .link-param-tag {
    margin-right: 0;
  }

  .param-value-panel {
    padding: 8px 16px 0;
  }

  .expand-section-title {
    font-weight: 600;
    margin-bottom: 8px;
    color: #303133;
  }

  .param-value-item {
    display: flex;
    gap: 12px;
    margin-bottom: 6px;
    font-size: 13px;
  }

  .param-value-name {
    min-width: 120px;
    color: #606266;
  }

  .param-value-text {
    color: #303133;
    word-break: break-all;
  }

  .param-value-empty {
    padding: 8px 16px;
    color: #909399;
    font-size: 13px;
  }

  .expand-link-block {
    padding: 8px 16px 12px;
    font-size: 13px;
    color: #303133;
  }

  .expand-link-row {
    margin-bottom: 6px;
    word-break: break-all;
  }

  .expand-link-label {
    color: #606266;
  }

  .conversion-rate-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .conversion-rate-suffix {
    color: #909399;
  }

  .rate-quick-tag {
    cursor: pointer;
  }

  .monitor-dialog-body {
    padding: 0 4px;
  }

  .monitor-dialog-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
  }

  .monitor-dialog-title {
    flex: 1;
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    line-height: 1.5;
    word-break: break-all;
  }

  .monitor-link-block {
    margin-bottom: 20px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .monitor-link-label {
    font-size: 14px;
    color: #606266;
    font-weight: 500;
    margin-bottom: 8px;
  }

  .action-map-block {
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px solid #ebeef5;
  }

  .action-map-title {
    font-weight: 600;
    color: #1f2329;
    margin-bottom: 6px;
  }

  .action-map-meta,
  .action-map-hint {
    color: #909399;
    font-size: 12px;
    margin-bottom: 8px;
  }

  .action-map-add {
    width: 100%;
    margin-top: 8px;
    border-style: dashed;
  }

  .monitor-link-text {
    font-size: 13px;
    line-height: 1.6;
    color: #303133;
    word-break: break-all;
    white-space: pre-wrap;
    background: #f5f7fa;
    border-radius: 4px;
    padding: 10px 12px;
    min-height: 40px;
  }
</style>
