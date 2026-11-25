<template>
  <div class="ad-data-wrapper">
    <div class="ad-data-list-content">
      <div class="ad-data-list">
        <div class="ad-data-list-header">渠道信息列表</div>
        <el-form :inline="true" class="pick-form-inline">
          <el-form-item class="pick-form-item" label="渠道ID">
            <el-select
              v-model="channel_id_value"
              filterable
              @change="handleAdDataPickChange"
              multiple
              collapse-tags
              placeholder="请选择">
              <el-option
                v-for="item in channel_id_options"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="客户ID">
            <el-select
              v-model="customer_id_value"
              filterable
              @change="handleAdDataPickChange"
              multiple
              collapse-tags
              placeholder="请选择">
              <el-option
                v-for="item in customer_id_options"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="应用ID">
            <el-select
              v-model="app_id_value"
              filterable
              @change="handleAdDataPickChange"
              multiple
              collapse-tags
              placeholder="请选择">
              <el-option
                v-for="item in app_id_options"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="pick-form-item" label="日期">
            <el-date-picker
              v-model="date_list"
              @change="handleDatePick"
              type="daterange"
              align="right"
              unlink-panels
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions"
              :clearable="false">
            </el-date-picker>
          </el-form-item>
        </el-form>
        <el-table
          :data="tableData"
          ref="adDataTable"
          row-key="key_id"
          @cell-click="handleCellClick"
          stripe
          style="width: 100%">
          <el-table-column
            prop="channel_id"
            label="渠道ID"
            width="180">
          </el-table-column>
          <el-table-column
            prop="customer_id"
            label="客户ID">
          </el-table-column>
          <el-table-column
            prop="app_id"
            label="应用ID">
          </el-table-column>
          <el-table-column
            prop="app_name"
            label="应用名称">
            <!--                        <template #default="scope">-->
            <!--                          <el-input-->
            <!--                            class="app-name-input"-->
            <!--                            size="mini"-->
            <!--                            maxlength="50"-->
            <!--                            v-if="scope.row.editing"-->
            <!--                            v-model="scope.row.app_name"-->
            <!--                            @blur="saveEdit(scope.row)"-->
            <!--                            placeholder="请输入应用名称"-->
            <!--                          ></el-input>-->
            <!--                          <span v-else>{{scope.row.app_name}}</span>-->
            <!--                        </template>-->
          </el-table-column>
          <el-table-column
            prop="app_conversion_rate_label"
            label="回调信息（渠道-应用）">
          </el-table-column>
          <el-table-column
            prop="customer_conversion_rate_label"
            label="回调信息（客户）">
          </el-table-column>
          <el-table-column
            prop="active_conversion_rate_label"
            label="生效回调信息">
          </el-table-column>
          <el-table-column
            label="操作">
            <template #default="scope">
              <el-button
                v-permission="'channel:edit'"
                type="primary"
                size="mini"
                @click="activeChannelAppModify(scope.row)"
              >编辑
              </el-button>
              <!--              <el-button-->
              <!--                v-if="!scope.row.editing"-->
              <!--                type="primary"-->
              <!--                size="mini"-->
              <!--                @click="activeMediaLinkModify(scope.row)"-->
              <!--              >编辑-->
              <!--              </el-button>-->
              <!--              <span v-else>-->
              <!--                <el-button size="mini" @click="cancelEdit(scope.row)" plain>取消</el-button>-->
              <!--                <el-button type="success" size="mini" @click="saveEdit(scope.row)">保存</el-button>-->
              <!--              </span>-->
            </template>
          </el-table-column>
        </el-table>
        <div class="page-wrapper">
          <el-pagination class="page-pagination"
                         background
                         :hide-on-single-page="true"
                         :current-page.sync="pageNum"
                         :page-size="pageSize"
                         @current-change="handlePageChange"
                         layout="prev, pager, next"
                         :total="total">
          </el-pagination>
        </div>
      </div>
    </div>
    <!-- 编辑渠道信息弹框 -->
    <el-dialog
      title="渠道信息"
      :visible.sync="modifyDialogVisible"
      width="800px"
      :close-on-click-modal="false"
      @close="closeChannelAppModify"
    >
      <el-form
        ref="appFormModifyRef"
        :model="channel_app_modify_form"
        :rules="media_modify_rules"
        label-width="100px"
      >
        <el-form-item label="应用名称：" prop="app_name">
          <el-input
            class="app-name-input"
            size="medium"
            maxlength="50"
            v-model="channel_app_modify_form.app_name"
            placeholder="请输入应用名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="回调率：" prop="conversion_rate">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <el-input-number
              v-model="channel_app_modify_form.conversion_rate"
              :min="0"
              :max="100"
              :precision="0"
              style="width: 180px"
            />
            <span style="color: #909399;">%</span>
            <!-- 使用 tag 作为快捷按钮 -->
            <el-tag
              v-for="item in media_conversion_rate_list"
              :key="item"
              size="small"
              type="primary"
              style="cursor: pointer;"
              @click="channel_app_modify_form.conversion_rate = item"
            >
              {{item}}%
            </el-tag>
          </div>
        </el-form-item>
        <el-form-item label="保底回调" prop="rate_min_limit">
          <el-radio-group v-model="channel_app_modify_form.rate_min_limit">
            <el-radio :label="false">关闭</el-radio>
            <el-radio :label="true">开启</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 回调数量输入框：当保底回调开启时显示 -->
        <el-form-item
          v-if="channel_app_modify_form.rate_min_limit === true"
          label="保底回调数量"
          prop="rate_min_limit_num">
          <el-input-number
            v-model="channel_app_modify_form.rate_min_limit_num"
            :min="1"
            :max="10"
            placeholder="请输入保底回调数量"
          />
        </el-form-item>

      </el-form>
      <div class="action-map-block">
        <div class="action-map-title">回传映射</div>
        <div class="action-map-meta">
          渠道 {{ channel_app_modify_form.channel_id }}
          / 应用 {{ channel_app_modify_form.app_id }}
          / 客户 {{ channel_app_modify_form.customer_id || '兜底' }}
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
        <el-button @click="modifyDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleChannelAppModify">
          确定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import {fetchAdChannelPickInfo, pageListAdChannel, saveAdChannelInfo} from "@/api/ad-data";
  import {listChannelActionMap, saveChannelActionMap} from "@/api/action-map";

  const NO_CALLBACK = '__NO__'

  export default {
    name: "ad_data",
    data() {
      return {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        hasNext: false,
        briefIntroduction: '',
        // 日期选择信息
        pickerOptions: {
          shortcuts: [{
            text: '今天',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '昨天',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24);
              end.setTime(end.getTime() - 3600 * 1000 * 24);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近三天',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 3);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近一周',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit('pick', [start, end]);
            }
          }]
        },
        date_list: [new Date().getTime() - 3600 * 1000 * 24 * 7, new Date()],
        // 广告渠道信息筛选信息列表
        ad_channel_pick_list: [],
        // 广告数据列表
        tableData: [],
        channel_id_options: [],
        channel_id_value: [],
        customer_id_options: [],
        customer_id_value: [],
        app_id_options: [],
        app_id_value: [],
        /**
         * 编辑链接弹框显示状态
         */
        modifyDialogVisible: false,
        submitLoading: false,
        channel_app_modify_form: {
          channel_id: '',
          customer_id: '',
          app_id: '',
          app_name: '',
          conversion_rate: 80,
          rate_min_limit: false,
          rate_min_limit_num: 10,
          extra_info: ''
        },
        media_modify_rules: {
          app_name: [{required: true, message: '应用名称必填'}],
          conversion_rate: [{required: true}],
          rate_min_limit: [{required: true}]
        },
        // 渠道-客户-应用回调率
        media_conversion_rate_list: [40, 50, 60, 70, 80],
        mapHint: '',
        mapRows: [],
        budgetActions: [],
        mediaActions: [],
        noCallback: NO_CALLBACK,
        // currentEditField: ''
      }
    },
    components: {
      // 'viewer': Viewer
    },
    methods: {
      // startEdit(row) {
      //   // 重置所有行的编辑状态
      //   this.tableData.forEach(item => {
      //     item.editing = false
      //   })
      //   const index = this.tableData.findIndex(item => item.key_id === row.key_id)
      //   if (index !== -1) {
      //     const newRow = JSON.parse(JSON.stringify(this.tableData[index]))
      //     newRow.editing = true
      //     this.$set(this.tableData, index, newRow)
      //   }
      //   // this.currentEditField = ''
      //   console.log(this.tableData)
      // },
      // cancelEdit(row) {
      //   // 将当前行设置为不编辑状态
      //   const index = this.tableData.findIndex(item => item.key_id === row.key_id)
      //   if (index !== -1) {
      //     const newRow = JSON.parse(JSON.stringify(this.tableData[index]))
      //     newRow.editing = false
      //     this.$set(this.tableData, index, newRow)
      //   }
      // },
      handleCellClick(row, column) {
        if (row.editing) {
          this.currentEditField = column.property
        }
      },
      // saveEdit(row) {
      //   row.editing = false
      //   // this.currentEditField = ''
      //   // 这里可以添加数据保存逻辑
      //   saveAdChannelInfo({
      //       channel_id: row.channel_id, customer_id: row.customer_id, app_id: row.app_id, app_name: row.app_name
      //     }
      //   ).then(res => {
      //       console.log('广告渠道信息更新完成:', res)
      //     }
      //   );
      // },
      /**
       * 触发媒体链接编辑弹框
       */
      activeChannelAppModify(row) {
        this.channel_app_modify_form = {
          channel_id: row.channel_id,
          customer_id: row.customer_id,
          app_id: row.app_id,
          app_name: row.app_name,
          conversion_rate: row.customer_conversion_rate ? row.customer_conversion_rate : 80,
          rate_min_limit: !!row.customer_rate_min_limit,
          rate_min_limit_num: row.customer_rate_min_limit_num ? row.customer_rate_min_limit_num : 10
        }
        this.modifyDialogVisible = true;
        this.loadChannelActionMap()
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
      loadChannelActionMap() {
        this.mapHint = ''
        this.mapRows = []
        this.budgetActions = []
        this.mediaActions = []
        listChannelActionMap({
          channel_id: this.channel_app_modify_form.channel_id,
          app_id: this.channel_app_modify_form.app_id,
          customer_id: this.channel_app_modify_form.customer_id || ''
        }).then(res => {
          if (res.data.code !== 0) {
            this.mapHint = res.data.message || '没有对应监测链接'
            return
          }
          const data = res.data.data || {}
          this.budgetActions = data.budget_actions || []
          this.mediaActions = data.media_actions || []
          this.mapRows = (data.rows || []).map(row => ({
            source_action: row.source_action,
            media_action: row.callback === 0 ? NO_CALLBACK : row.target_action
          }))
        })
      },
      closeChannelAppModify() {
        this.modifyDialogVisible = false;
        // 关闭时重置表单
        this.$refs.appFormModifyRef.resetFields()
      },
      /**
       * 编辑媒体链接
       */
      handleChannelAppModify() {
        const channel_app_info = {
          channel_id: this.channel_app_modify_form.channel_id,
          customer_id: this.channel_app_modify_form.customer_id,
          app_id: this.channel_app_modify_form.app_id,
          app_name: this.channel_app_modify_form.app_name,
          conversion_rate: this.channel_app_modify_form.conversion_rate,
          rate_min_limit: this.channel_app_modify_form.rate_min_limit,
          rate_min_limit_num: this.channel_app_modify_form.rate_min_limit_num
        }
        saveAdChannelInfo(channel_app_info
        ).then(res => {
            console.log('广告渠道信息更新完成:', res)
            const index = this.tableData.findIndex(item => (item.channel_id === this.channel_app_modify_form.channel_id
              && item.customer_id === this.channel_app_modify_form.customer_id
              && item.app_id === this.channel_app_modify_form.app_id))
            if (index !== -1) {
              const newRow = JSON.parse(JSON.stringify(this.tableData[index]))
              newRow.customer_conversion_rate = this.channel_app_modify_form.conversion_rate
              newRow.customer_rate_min_limit = this.channel_app_modify_form.rate_min_limit
              newRow.customer_rate_min_limit_num = this.channel_app_modify_form.rate_min_limit_num
              if (newRow.app_conversion_rate) {
                if (newRow.app_rate_min_limit) {
                  newRow.app_conversion_rate_label = newRow.app_conversion_rate + '% 开启 ' + newRow.app_rate_min_limit_num
                } else {
                  newRow.app_conversion_rate_label = newRow.app_conversion_rate + '% 关闭 '
                }
              }
              if (newRow.customer_conversion_rate) {
                if (newRow.customer_rate_min_limit) {
                  newRow.customer_conversion_rate_label = newRow.customer_conversion_rate + '% 开启 ' + newRow.customer_rate_min_limit_num
                } else {
                  newRow.customer_conversion_rate_label = newRow.customer_conversion_rate + '% 关闭 '
                }
              }
              if (newRow.customer_conversion_rate_label) {
                newRow.active_conversion_rate_label = newRow.customer_conversion_rate_label
              } else if (newRow.app_conversion_rate_label) {
                newRow.active_conversion_rate_label = newRow.app_conversion_rate_label
              }
              this.$set(this.tableData, index, newRow)
            }
            if (this.mapHint) {
              this.closeChannelAppModify();
              return
            }
            const invalid = this.mapRows.some(row => !row.source_action || !row.media_action)
            if (invalid) {
              this.$message.error('请补全回传映射')
              return
            }
            const sources = this.mapRows.map(row => row.source_action)
            if (new Set(sources).size !== sources.length) {
              this.$message.error('同一客户的预算行为不能重复')
              return
            }
            saveChannelActionMap({
              channel_id: this.channel_app_modify_form.channel_id,
              app_id: this.channel_app_modify_form.app_id,
              customer_id: this.channel_app_modify_form.customer_id || '',
              rows: this.mapRows.map(row => ({
                source_action: row.source_action,
                target_action: row.media_action === NO_CALLBACK ? '' : row.media_action,
                callback: row.media_action === NO_CALLBACK ? 0 : 1
              }))
            }).then(mapRes => {
              if (mapRes.data.code !== 0) {
                this.$message.error(mapRes.data.message || '回传映射保存失败')
                return
              }
              this.closeChannelAppModify();
            })
          }
        );
      },
      handlePageChange() {
        this.listAdData()
      },
      handleDatePick() {
        this.pageNum = 1;
        this.channel_id_options = [];
        this.customer_id_options = [];
        this.app_id_options = [];
        this.channel_id_value = [];
        this.customer_id_value = [];
        this.app_id_value = [];
        this.listAdDataPickInfo();
        this.listAdData();
      },
      listAdDataPickInfo() {
        // 查询广告数据筛选信息
        let query_start_date = new Date(this.date_list[0])
        let query_end_date = new Date(this.date_list[1])
        let start_date = this.shanghaiTime(query_start_date)
        let end_date = this.shanghaiTime(query_end_date)
        fetchAdChannelPickInfo({
            start_date_time: start_date, end_date_time: end_date
          }
        ).then(res => {
            if (res.data.data != null) {
              this.ad_channel_pick_list = res.data.data.list;
              this.initAdChannelPickInfo();
            }
          }
        );
      },
      initAdChannelPickInfo() {
        // 初始处理广告渠道筛选信息
        // if (refresh_data)
        let channel_id_set = new Set();
        let customer_id_set = new Set();
        let app_id_set = new Set();
        for (let ad_channel_pick of this.ad_channel_pick_list) {
          const {channel_id, customer_id, app_id} = ad_channel_pick;
          // if (this.ad_type_value !== '' && ad_type !== this.ad_type_value) {
          //   continue;
          // }
          channel_id_set.add(channel_id)
          customer_id_set.add(customer_id)
          app_id_set.add(app_id)
        }
        for (const channel_id of channel_id_set) {
          let label = channel_id;
          if (channel_id === '') {
            label = '空值';
          }
          this.channel_id_options.push({value: channel_id, label: label});
        }
        for (const customer_id of customer_id_set) {
          let label = customer_id;
          if (customer_id === '') {
            label = '空值';
          }
          this.customer_id_options.push({value: customer_id, label: label});
        }
        for (const app_id of app_id_set) {
          let label = app_id;
          if (app_id === '') {
            label = '空值';
          }
          this.app_id_options.push({value: app_id, label: label});
        }
      },
      handleAdDataPickChange() {
        // 处理广告数据筛选
        // if (refresh_data)

        // 触发查询
        this.pageNum = 1;
        this.listAdData();
      },
      listAdData() {
        console.log(this.date_list[0])
        let query_start_date = new Date(this.date_list[0])
        let query_end_date = new Date(this.date_list[1])
        let start_date = this.shanghaiTime(query_start_date)
        let end_date = this.shanghaiTime(query_end_date)
        let ad_data_query_param = {
          start_date_time: start_date,
          end_date_time: end_date,
          channel_id_list: this.channel_id_value,
          customer_id_list: this.customer_id_value,
          app_id_list: this.app_id_value,
          ad_status_list: this.ad_status_value
        }
        if (this.ad_type_value !== '') {
          ad_data_query_param.ad_type = this.ad_type_value
        }
        pageListAdChannel({
            page_num: this.pageNum,
            page_size: this.pageSize,
            query_param: ad_data_query_param
          }
        ).then(res => {
            if (res.data.data != null) {
              this.tableData = res.data.data.list;
              for (let rowData of this.tableData) {
                // // 设置行初始编辑状态为false
                // rowData.editing = false;
                rowData.key_id = rowData.channel_id + "_" + rowData.customer_id + "_" + rowData.app_id;
                if (rowData.app_conversion_rate) {
                  if (rowData.app_rate_min_limit) {
                    rowData.app_conversion_rate_label = rowData.app_conversion_rate + '% 开启 ' + rowData.app_rate_min_limit_num
                  } else {
                    rowData.app_conversion_rate_label = rowData.app_conversion_rate + '% 关闭 '
                  }
                }
                if (rowData.customer_conversion_rate) {
                  if (rowData.customer_rate_min_limit) {
                    rowData.customer_conversion_rate_label = rowData.customer_conversion_rate + '% 开启 ' + rowData.customer_rate_min_limit_num
                  } else {
                    rowData.customer_conversion_rate_label = rowData.customer_conversion_rate + '% 关闭 '
                  }
                }
                if (rowData.customer_conversion_rate_label) {
                  rowData.active_conversion_rate_label = rowData.customer_conversion_rate_label
                } else if (rowData.app_conversion_rate_label) {
                  rowData.active_conversion_rate_label = rowData.app_conversion_rate_label
                }
              }
              this.total = res.data.data.total;
              this.hasNext = res.data.data.hasNext;
            }
          }
        );
      },
      shanghaiTime(date) {
        // 上海时间 = UTC时间 + 8小时
        date.setHours(date.getHours() + 8)

        // 格式化为本地时间字符串
        return date
      }
    },
    computed: {
      canSubmit() {
        return this.briefIntroduction === '';
      }
    },
    created() {
      this.listAdDataPickInfo();
      this.listAdData();
    }
  }
</script>

<style lang="scss" scoped>

  .ad-data-wrapper {
  }

  .ad-data-list-content {
    //padding-top: 20px;
    display: flex;
  }

  .ad-data-list {
    //min-width: 584px;
    width: 100%;
  }

  .ad-data-list-header {
    font-weight: 600;
    font-size: 24px;
    line-height: 40px;
    color: #212121;
    word-break: break-word;
    padding-bottom: 20px;
  }

  .issue-brief-introduction {
    width: 60%;
  }

  .ad-data-info-header {
    font-weight: 600;
    font-size: 24px;
    line-height: 40px;
    color: #212121;
    word-break: break-word;
    padding-bottom: 20px;
  }

  .ad-data-info-button {
    padding-top: 10px;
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

.page-wrapper {
    //position: absolute;
    //bottom: 0;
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


  .ad-data {
    height: 50px;
    padding-bottom: 10px;
    cursor: default;
  }

  .tool-content {
    cursor: pointer;
  }

  .app-name-input {
    max-width: 200px;
  }
</style>
