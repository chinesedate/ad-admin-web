<template>
  <div class="ad-data-wrapper">
    <div class="ad-data-list-content">
      <div class="ad-data-list">
        <div class="ad-data-list-header">流量过滤</div>
        <el-form :inline="true" class="pick-form-inline">
          <el-form-item class="pick-form-item" label="搜索">
            <el-input
                class="adv-link-search"
                clearable
                placeholder="渠道标识 / 渠道ID / 客户ID / 应用ID"
                @input="handleFilterChange"
                prefix-icon="el-icon-search"
                v-model="search_keyword">
            </el-input>
          </el-form-item>
          <el-form-item class="pick-form-item" label="规则类型">
            <el-select v-model="filter_rule_type" clearable placeholder="全部" @change="handleFilterChange" style="width: 140px">
              <el-option
                  v-for="item in ruleTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="命中动作">
            <el-select v-model="filter_hit_action" clearable placeholder="全部" @change="handleFilterChange" style="width: 140px">
              <el-option
                  v-for="item in actionOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="状态">
            <el-radio-group v-model="filter_is_active" @change="handleFilterChange">
              <el-radio :label="null">全部</el-radio>
              <el-radio :label="0">开启</el-radio>
              <el-radio :label="1">关闭</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item class="pick-form-item">
            <el-button v-permission="'flow:edit'" type="primary" @click="openAddDialog">添加</el-button>
          </el-form-item>
        </el-form>
        <el-table
            :data="tableData"
            ref="mediaFlowFilterTable"
            row-key="id"
            stripe
            class="adv-media-table"
            style="width: 100%">
          <el-table-column prop="id" label="ID" min-width="70" align="center" show-overflow-tooltip/>
          <el-table-column prop="channel_code" label="渠道标识" min-width="100" show-overflow-tooltip/>
          <el-table-column prop="customer_id" label="客户ID" min-width="100" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.customer_id || '—' }}
            </template>
          </el-table-column>
          <el-table-column prop="channel_id" label="渠道ID" min-width="120" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.channel_id || '不限' }}
            </template>
          </el-table-column>
          <el-table-column prop="app_id" label="应用ID" min-width="130" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.app_id || '不限' }}
            </template>
          </el-table-column>
          <el-table-column prop="hit_action" label="命中动作" min-width="120" align="center">
            <template #default="scope">
              <el-tag :type="actionTagType(scope.row.hit_action)" size="small" effect="light">
                {{ actionLabel(scope.row.hit_action) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="过滤规则" min-width="320" class-name="rule-summary-col">
            <template #default="scope">
              <div v-if="scope.row.rules && scope.row.rules.length" class="rule-summary-list">
                <div v-for="rule in scope.row.rules" :key="rule.id" class="rule-summary-item">
                  {{ ruleSummary(rule) }}
                </div>
              </div>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column prop="is_active" label="状态" min-width="90" align="center">
            <template #default="scope">
              <el-tag
                  v-if="Number(scope.row.is_active) === 0"
                  type="success"
                  size="small"
                  effect="light">开启
              </el-tag>
              <el-tag
                  v-else
                  type="info"
                  size="small"
                  effect="light">关闭
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="note_info" label="备注" min-width="120" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.note_info || '—' }}
            </template>
          </el-table-column>
          <el-table-column prop="create_time" label="添加时间" min-width="150" show-overflow-tooltip/>
          <el-table-column prop="update_time" label="修改时间" min-width="150" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.update_time || scope.row.create_time || '—' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right" align="center" class-name="adv-media-op-col">
            <template #default="scope">
              <el-button v-permission="'flow:edit'" type="primary" size="mini" class="adv-link-operate-button" @click="openEditDialog(scope.row)">
                编辑
              </el-button>
              <el-popconfirm title="确定删除吗？" @confirm="handleRemove(scope.row)">
                <template #reference>
                  <el-button v-permission="'flow:edit'" type="danger" size="mini" class="adv-link-operate-button">删除</el-button>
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
              :total="total">
          </el-pagination>
        </div>
      </div>
    </div>

    <el-dialog
        :title="isEdit ? '编辑流量过滤' : '添加流量过滤'"
        :visible.sync="dialogVisible"
        width="760px"
        :close-on-click-modal="false"
        @close="closeDialog">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="130px">
        <el-form-item label="渠道标识：" prop="channel_code">
          <el-input v-model="form.channel_code" maxlength="32" placeholder="如 kuaishou"/>
        </el-form-item>
        <el-form-item label="客户ID：" prop="customer_id">
          <el-input v-model="form.customer_id" maxlength="100" placeholder="请输入客户ID"/>
        </el-form-item>
        <el-form-item label="渠道ID：" prop="channel_id">
          <el-input v-model="form.channel_id" maxlength="32" placeholder="选填，空表示不限"/>
        </el-form-item>
        <el-form-item label="应用ID：" prop="app_id">
          <el-input v-model="form.app_id" maxlength="100" placeholder="选填，空表示不限"/>
        </el-form-item>
        <el-form-item label="状态：" prop="is_active">
          <el-radio-group v-model="form.is_active">
            <el-radio :label="0">开启</el-radio>
            <el-radio :label="1">关闭</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="命中动作：" prop="hit_action">
          <el-select v-model="form.hit_action" style="width: 220px">
            <el-option
                v-for="item in actionOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"/>
          </el-select>
          <div class="form-item-tip">触发该配置下任一规则时执行该动作：转曝光；只记录不上报；拦截不上报</div>
        </el-form-item>
        <el-form-item label="过滤规则：">
          <div class="rule-list">
            <div v-for="(rule, index) in form.rules" :key="index" class="rule-item">
              <div class="rule-item-header">
                <span class="rule-item-title">规则 {{ index + 1 }}</span>
                <el-button
                    type="danger"
                    plain
                    size="mini"
                    :disabled="form.rules.length <= 1"
                    @click="handleRemoveRule(index)">删除规则</el-button>
              </div>
              <el-form-item label="规则类型：" label-width="100px" class="rule-sub-item">
                <el-select v-model="rule.rule_type" style="width: 200px">
                  <el-option
                      v-for="item in ruleTypeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"/>
                </el-select>
              </el-form-item>
              <el-form-item v-if="rule.rule_type !== 'abnormal_field'" label="统计维度：" label-width="100px" class="rule-sub-item">
                <el-select v-model="rule.key_fields" multiple style="width: 100%" placeholder="请选择统计维度">
                  <el-option
                      v-for="item in keyFieldOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"/>
                </el-select>
                <div class="form-item-tip">可组合多个维度（如 IP+UA）</div>
              </el-form-item>
              <el-form-item v-if="rule.rule_type !== 'abnormal_field'" label="统计窗口：" label-width="100px" class="rule-sub-item">
                <el-input-number v-model="rule.window_seconds" :min="0" :precision="0" style="width: 160px"/>
                <span class="unit-suffix">秒</span>
                <div class="form-item-tip">0 表示当天自然日；大于 0 表示按该秒数滑动窗口</div>
              </el-form-item>
              <el-form-item v-if="rule.rule_type === 'freq_limit'" label="频次阈值：" label-width="100px" class="rule-sub-item">
                <el-input-number v-model="rule.threshold" :min="1" :precision="0" style="width: 160px"/>
                <span class="unit-suffix">次</span>
                <div class="form-item-tip">窗口内前 N 次放行，第 N+1 次起命中规则；N=1 即去重</div>
              </el-form-item>
              <el-form-item v-if="rule.rule_type === 'abnormal_field'" label="字段列表：" label-width="100px" class="rule-sub-item">
                <el-select v-model="rule.check_fields" multiple style="width: 100%" placeholder="请选择要校验的字段">
                  <el-option
                      v-for="item in fieldOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"/>
                </el-select>
                <div class="form-item-tip">校验所选字段是否为空、格式是否正确；多选时任一字段异常即命中</div>
              </el-form-item>
            </div>
            <el-button type="primary" plain size="mini" :disabled="canAddRuleDisabled" @click="handleAddRule">添加规则</el-button>
            <div class="form-item-tip">最多配置3个频次限制规则和1个异常字段规则；任一规则命中即按配置的命中动作处理</div>
          </div>
        </el-form-item>
        <el-form-item label="备注：" prop="note_info">
          <el-input
              type="textarea"
              :rows="2"
              maxlength="200"
              show-word-limit
              v-model="form.note_info"
              placeholder="选填"/>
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
  addMediaFlowFilter,
  pageListMediaFlowFilter,
  removeMediaFlowFilter,
  updateMediaFlowFilter
} from '@/api/ad-data'

const RULE_TYPE_OPTIONS = [
  {value: 'freq_limit', label: '频次限制'},
  {value: 'abnormal_field', label: '异常字段'}
]

const ACTION_OPTIONS = [
  {value: 'convert_show', label: '转曝光'},
  {value: 'record_only', label: '只记录不上报'},
  {value: 'block', label: '拦截不上报'}
]

const KEY_FIELD_OPTIONS = [
  {value: 'ip', label: 'IP'},
  {value: 'ua', label: 'UA'},
  {value: 'oaid', label: 'OAID'},
  {value: 'oaid_md5', label: 'OAID_MD5'},
  {value: 'imei', label: 'IMEI'},
  {value: 'imei_md5', label: 'IMEI_MD5'},
  {value: 'idfa', label: 'IDFA'},
  {value: 'idfa_md5', label: 'IDFA_MD5'},
  {value: 'caid', label: 'CAID'},
  {value: 'caid_version', label: 'CAID版本'},
  {value: 'model', label: '设备机型'},
  {value: 'os_version', label: '系统版本'},
  {value: 'android_id', label: 'ANDROID_ID'},
  {value: 'creative_id', label: '创意ID'},
  {value: 'plan_id', label: '计划ID'},
  {value: 'group_id', label: '广告组ID'}
]

const FIELD_OPTIONS = [
  {value: 'ip', label: 'IP'},
  {value: 'ua', label: 'UA'},
  {value: 'oaid', label: 'OAID'},
  {value: 'oaid_md5', label: 'OAID_MD5'},
  {value: 'imei', label: 'IMEI'},
  {value: 'imei_md5', label: 'IMEI_MD5'},
  {value: 'idfa', label: 'IDFA'},
  {value: 'idfa_md5', label: 'IDFA_MD5'},
  {value: 'android_id', label: 'ANDROID_ID'},
  {value: 'caid', label: 'CAID'},
  {value: 'caid_version', label: 'CAID版本'},
  {value: 'model', label: '设备机型'},
  {value: 'os_version', label: '系统版本'}
]

function buildLabelMap(options) {
  return options.reduce((map, item) => {
    map[item.value] = item.label
    return map
  }, {})
}

const RULE_TYPE_LABEL_MAP = buildLabelMap(RULE_TYPE_OPTIONS)
const ACTION_LABEL_MAP = buildLabelMap(ACTION_OPTIONS)
const KEY_FIELD_LABEL_MAP = buildLabelMap(KEY_FIELD_OPTIONS)
const FIELD_LABEL_MAP = buildLabelMap(FIELD_OPTIONS)

export default {
  name: 'media_flow_filter_list',
  data() {
    return {
      ruleTypeOptions: RULE_TYPE_OPTIONS,
      actionOptions: ACTION_OPTIONS,
      keyFieldOptions: KEY_FIELD_OPTIONS,
      fieldOptions: FIELD_OPTIONS,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      search_keyword: '',
      filter_rule_type: '',
      filter_hit_action: '',
      filter_is_active: null,
      tableData: [],
      dialogVisible: false,
      isEdit: false,
      submitLoading: false,
      form: this.buildDefaultForm(),
      rules: {
        channel_code: [{required: true, message: '请输入渠道标识', trigger: 'blur'}],
        customer_id: [{required: true, message: '请输入客户ID', trigger: 'blur'}],
        hit_action: [{required: true, message: '请选择命中动作', trigger: 'change'}],
        is_active: [{required: true, message: '请选择状态', trigger: 'change'}]
      }
    }
  },
  computed: {
    canAddRuleDisabled() {
      const rules = this.form.rules || []
      const freqCount = rules.filter(rule => rule.rule_type === 'freq_limit').length
      const abnormalCount = rules.filter(rule => rule.rule_type === 'abnormal_field').length
      return freqCount >= 3 && abnormalCount >= 1
    }
  },
  mounted() {
    this.listMediaFlowFilter()
  },
  methods: {
    buildDefaultRule(ruleType = 'freq_limit') {
      if (ruleType === 'abnormal_field') {
        return {
          rule_type: 'abnormal_field',
          key_fields: [],
          window_seconds: 0,
          threshold: 0,
          check_fields: []
        }
      }
      return {
        rule_type: 'freq_limit',
        key_fields: ['ip'],
        window_seconds: 0,
        threshold: 1,
        check_fields: []
      }
    },
    buildDefaultForm() {
      return {
        id: null,
        channel_code: '',
        customer_id: '',
        channel_id: '',
        app_id: '',
        hit_action: 'convert_show',
        is_active: 0,
        note_info: '',
        rules: [this.buildDefaultRule()]
      }
    },
    ruleTypeLabel(ruleType) {
      return RULE_TYPE_LABEL_MAP[ruleType] || ruleType || '—'
    },
    actionLabel(action) {
      return ACTION_LABEL_MAP[action] || action || '—'
    },
    actionTagType(action) {
      if (action === 'block') {
        return 'danger'
      }
      if (action === 'record_only') {
        return 'warning'
      }
      return 'success'
    },
    formatKeyFields(keyFields) {
      if (!keyFields) {
        return '—'
      }
      return keyFields.split(',').map(item => KEY_FIELD_LABEL_MAP[item.trim()] || item.trim()).join(' + ')
    },
    formatCheckFields(checkFields) {
      if (!checkFields) {
        return '—'
      }
      return checkFields.split(',')
          .map(item => FIELD_LABEL_MAP[item.trim()] || item.trim())
          .join(' / ')
    },
    ruleSummary(rule) {
      if (rule.rule_type === 'freq_limit') {
        const windowText = Number(rule.window_seconds) > 0 ? `${rule.window_seconds}秒内` : '当天'
        const threshold = Number(rule.threshold) || 1
        const thresholdText = threshold === 1 ? '一次' : `${threshold}次`
        return `频次限制：${this.formatKeyFields(rule.key_fields)}，${windowText}放行${thresholdText}`
      }
      if (rule.rule_type === 'abnormal_field') {
        return `异常字段：${this.formatCheckFields(rule.check_fields)}`
      }
      return this.ruleTypeLabel(rule.rule_type)
    },
    handleFilterChange() {
      this.pageNum = 1
      this.listMediaFlowFilter()
    },
    handlePageChange(page) {
      this.pageNum = page
      this.listMediaFlowFilter()
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.pageNum = 1
      this.listMediaFlowFilter()
    },
    buildQueryParam() {
      const query_param = {
        keyword: (this.search_keyword || '').trim() || undefined
      }
      if (this.filter_is_active === 0 || this.filter_is_active === 1) {
        query_param.is_active = this.filter_is_active
      }
      if (this.filter_rule_type) {
        query_param.rule_type = this.filter_rule_type
      }
      if (this.filter_hit_action) {
        query_param.hit_action = this.filter_hit_action
      }
      return query_param
    },
    listMediaFlowFilter() {
      pageListMediaFlowFilter({
        page_num: this.pageNum,
        page_size: this.pageSize,
        query_param: this.buildQueryParam()
      }).then(res => {
        const data = res.data.data
        if (data != null) {
          this.tableData = data.list || []
          this.total = data.total || 0
        }
        // 过滤规则列是多行内容，行高不固定；刷新数据后需要重算布局，
        // 否则 fixed=right 的操作列与主表行高/位置不同步，按钮会出现错位
        this.$nextTick(() => {
          this.$refs.mediaFlowFilterTable && this.$refs.mediaFlowFilterTable.doLayout()
        })
      })
    },
    resetForm() {
      this.form = this.buildDefaultForm()
    },
    openAddDialog() {
      this.isEdit = false
      this.resetForm()
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.formRef && this.$refs.formRef.clearValidate())
    },
    openEditDialog(row) {
      this.isEdit = true
      const rowRules = (row.rules || []).map(rule => ({
        id: rule.id,
        rule_type: rule.rule_type || 'freq_limit',
        key_fields: (rule.key_fields || '').split(',').map(item => item.trim()).filter(Boolean),
        window_seconds: Number(rule.window_seconds) || 0,
        threshold: Number(rule.threshold) || 1,
        check_fields: (rule.check_fields || '').split(',').map(item => item.trim()).filter(Boolean)
      }))
      this.form = {
        id: row.id,
        channel_code: row.channel_code || '',
        customer_id: row.customer_id || '',
        channel_id: row.channel_id || '',
        app_id: row.app_id || '',
        hit_action: row.hit_action || 'convert_show',
        is_active: row.is_active == null ? 0 : Number(row.is_active),
        note_info: row.note_info || '',
        rules: rowRules.length ? rowRules : [this.buildDefaultRule()]
      }
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.formRef && this.$refs.formRef.clearValidate())
    },
    closeDialog() {
      this.dialogVisible = false
      this.isEdit = false
      this.submitLoading = false
      this.resetForm()
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    },
    handleAddRule() {
      const rules = this.form.rules || []
      const freqCount = rules.filter(rule => rule.rule_type === 'freq_limit').length
      const abnormalCount = rules.filter(rule => rule.rule_type === 'abnormal_field').length
      if (freqCount < 3) {
        this.form.rules.push(this.buildDefaultRule('freq_limit'))
        return
      }
      if (abnormalCount < 1) {
        this.form.rules.push(this.buildDefaultRule('abnormal_field'))
        return
      }
      this.$message.warning('最多允许配置3个频次限制规则和1个异常字段规则')
    },
    handleRemoveRule(index) {
      if (this.form.rules.length <= 1) {
        return
      }
      this.form.rules.splice(index, 1)
    },
    validateRules() {
      const rules = this.form.rules || []
      if (!rules.length) {
        return '至少配置一条过滤规则'
      }
      const freqCount = rules.filter(rule => rule.rule_type === 'freq_limit').length
      if (freqCount > 3) {
        return '频次限制规则最多允许配置3条'
      }
      const abnormalCount = rules.filter(rule => rule.rule_type === 'abnormal_field').length
      if (abnormalCount > 1) {
        return '异常字段规则最多允许配置1条'
      }
      const freqSignatures = new Set()
      for (let i = 0; i < rules.length; i++) {
        const rule = rules[i]
        const prefix = `第${i + 1}条规则：`
        if (!rule.rule_type) {
          return prefix + '请选择规则类型'
        }
        if (rule.rule_type !== 'abnormal_field') {
          if (!rule.key_fields || !rule.key_fields.length) {
            return prefix + '请选择统计维度'
          }
          const seconds = Number(rule.window_seconds)
          if (rule.window_seconds === null || rule.window_seconds === undefined || Number.isNaN(seconds) || seconds < 0) {
            return prefix + '统计窗口不能为负数'
          }
        }
        if (rule.rule_type === 'freq_limit') {
          if (!rule.threshold || Number(rule.threshold) <= 0) {
            return prefix + '频次阈值必须大于0'
          }
          const keySignature = (rule.key_fields || [])
              .map(item => String(item).trim().toLowerCase())
              .filter(Boolean)
              .sort()
              .join(',')
          const signature = [
            keySignature,
            Number(rule.window_seconds) || 0,
            Number(rule.threshold) || 0
          ].join('|')
          if (freqSignatures.has(signature)) {
            return prefix + '与前面的频次限制规则重复，同样的规则只能添加一条'
          }
          freqSignatures.add(signature)
        }
        if (rule.rule_type === 'abnormal_field') {
          if (!rule.check_fields || !rule.check_fields.length) {
            return prefix + '请选择字段列表'
          }
        }
      }
      return ''
    },
    // trim 字符串字段并回写到 form，返回请求 payload
    // 回写是为了让必填校验也基于 trim 后的值，避免纯空格绕过校验
    trimForm() {
      const form = this.form
      form.channel_code = (form.channel_code || '').trim()
      form.customer_id = (form.customer_id || '').trim()
      form.channel_id = (form.channel_id || '').trim()
      form.app_id = (form.app_id || '').trim()
      form.note_info = (form.note_info || '').trim()
      const rulePayload = (form.rules || []).map(rule => {
        const ruleType = rule.rule_type
        return {
          id: rule.id || undefined,
          rule_type: ruleType,
          key_fields: ruleType === 'abnormal_field' ? '' : (rule.key_fields || []).join(','),
          window_seconds: ruleType === 'abnormal_field' ? 0 : (Number(rule.window_seconds) || 0),
          threshold: ruleType === 'freq_limit' ? (Number(rule.threshold) || 0) : 0,
          check_fields: ruleType === 'abnormal_field' ? (rule.check_fields || []).join(',') : ''
        }
      })
      return {
        channel_code: form.channel_code,
        customer_id: form.customer_id,
        channel_id: form.channel_id,
        app_id: form.app_id,
        hit_action: form.hit_action,
        is_active: Number(form.is_active),
        note_info: form.note_info,
        rules: rulePayload
      }
    },
    handleSubmit() {
      const ruleError = this.validateRules()
      if (ruleError) {
        this.$message.error(ruleError)
        return
      }
      const payload = this.trimForm()
      this.$refs.formRef.validate(valid => {
        if (!valid) {
          return false
        }
        this.submitLoading = true
        if (this.isEdit) {
          updateMediaFlowFilter({id: this.form.id, ...payload}).then(() => {
            this.$message.success('保存成功')
            this.closeDialog()
            this.listMediaFlowFilter()
          }).finally(() => {
            this.submitLoading = false
          })
        } else {
          addMediaFlowFilter(payload).then(() => {
            this.$message.success('添加成功')
            this.closeDialog()
            this.pageNum = 1
            this.listMediaFlowFilter()
          }).finally(() => {
            this.submitLoading = false
          })
        }
      })
    },
    handleRemove(row) {
      removeMediaFlowFilter(row.id).then(() => {
        this.$message.success('删除成功')
        this.pageNum = 1
        this.listMediaFlowFilter()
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
}

.ad-data-list-header {
  font-weight: 600;
  font-size: 24px;
  line-height: 40px;
  color: #212121;
  padding-bottom: 20px;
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

.adv-link-search {
  width: 320px;
}

.adv-link-operate-button {
  margin-right: 6px;
}

.unit-suffix {
  padding-left: 6px;
  line-height: 40px;
  color: #909399;
}

.form-item-tip {
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
  margin-top: 5px;
}

.rule-list {
  width: 100%;
}

.rule-item {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 12px 12px 0;
  margin-bottom: 12px;
  background-color: #fafafa;
}

.rule-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.rule-item-title {
  font-weight: 600;
  color: #303133;
}

.rule-sub-item {
  margin-bottom: 12px;
}

.rule-summary-list {
  line-height: 1.6;
}

.rule-summary-item {
  white-space: normal;
  word-break: break-all;
}

.adv-media-table ::v-deep .rule-summary-col .cell {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
}

.adv-media-table {
  ::v-deep .el-table__header-wrapper table,
  ::v-deep .el-table__body-wrapper table {
    table-layout: fixed;
    width: 100%;
  }

  ::v-deep .cell {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  ::v-deep .adv-media-op-col .cell {
    white-space: nowrap;
    overflow: visible;
  }

  // 固定列覆盖在主表格之上，需要不透明背景，否则会透出被挤压的原始单元格
  ::v-deep .el-table__fixed-right {
    background-color: #fff;
  }

  ::v-deep .el-table__fixed-right .cell {
    white-space: nowrap;
  }
}
</style>
