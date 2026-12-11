const KEY = "discovery_edit_requests"

function readAll() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAll(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function getEditRequests() {
  return readAll().filter((request) => request.status === "pendente")
}

export function saveEditRequest(request) {
  const list = readAll()
  list.unshift({
    ...request,
    id: Date.now(),
    status: "pendente",
    criado_em: new Date().toISOString(),
  })
  writeAll(list)
}

export function setRequestStatus(requestId, status) {
  writeAll(readAll().map((request) => (
    request.id === requestId ? { ...request, status } : request
  )))
}
