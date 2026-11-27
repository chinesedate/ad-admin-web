import request from '@/utils/request'

export function pageActionMap(data) {
  return request({
    url: '/track/admin/action-map/list',
    method: 'post',
    data
  })
}

export function actionMapOptions() {
  return request({
    url: '/track/admin/action-map/options',
    method: 'post'
  })
}

export function searchActionMapLinks(data) {
  return request({
    url: '/track/admin/action-map/links',
    method: 'post',
    data
  })
}

export function actionMapLinkActions(data) {
  return request({
    url: '/track/admin/action-map/link-actions',
    method: 'post',
    data
  })
}

export function saveActionMap(data) {
  return request({
    url: '/track/admin/action-map',
    method: 'post',
    data
  })
}

export function removeActionMap(id) {
  return request({
    url: '/track/admin/action-map/' + id,
    method: 'delete'
  })
}

export function listChannelActionMap(data) {
  return request({
    url: '/track/admin/action-map/channel-list',
    method: 'post',
    data
  })
}

export function listMediaLinkActionMap(data) {
  return request({
    url: '/track/admin/action-map/media-link-options',
    method: 'post',
    data
  })
}

export function saveMediaLinkActionMap(data) {
  return request({
    url: '/track/admin/action-map/media-link-save',
    method: 'post',
    data
  })
}

export function saveChannelActionMap(data) {
  return request({
    url: '/track/admin/action-map/channel-save',
    method: 'post',
    data
  })
}
