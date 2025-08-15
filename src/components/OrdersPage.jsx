import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search, Clock, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Checkbox } from '@/components/ui/checkbox.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { useToast } from '@/hooks/use-toast.js'

const API_URL = "/api/orders.php"

const STATUS_MAP = {
  all: 'all',
  encours: 'En cours',
  enretard: 'En retard',
  termine: 'Terminer',
  recuperer: 'recuperer',
  livrer: 'livrer'
}

function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [personalizations, setPersonalizations] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [formData, setFormData] = useState({
    customization_id: '',
    order_date: '',
    collection_date: '',
    is_completed: false
  })
  const { toast } = useToast()

  useEffect(() => {
    loadData()
    loadPersonalizations()
  }, [])

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]

    // Calcul de "retard" côté front
    const updatedOrders = orders.map(order => {
      const isLate = order.statut_personnalisation === 'En cours' && order.date_recuperation < today
      return { ...order, isLate }
    })

    // Recherche
    let filtered = updatedOrders.filter(order =>
      (order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       order.type_objet?.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    // Filtre par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => {
        if (statusFilter === 'enretard') return order.isLate
        return order.statut_personnalisation === STATUS_MAP[statusFilter]
      })
    }

    setFilteredOrders(filtered)
  }, [orders, searchTerm, statusFilter])

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      setOrders(Array.isArray(data.records) ? data.records : [])
    } catch {
      toast({ title: "Erreur", description: "Impossible de charger les commandes", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const loadPersonalizations = async () => {
    try {
      const res = await fetch(`${API_URL}?list=personalizations`)
      const data = await res.json()
      setPersonalizations(Array.isArray(data.records) ? data.records : [])
    } catch {
      toast({ title: "Erreur", description: "Impossible de charger les personnalisations", variant: "destructive" })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const submitData = {
        id_personnalisation: parseInt(formData.customization_id),
        date_commande: formData.order_date,
        date_recuperation: formData.collection_date,
        statut_personnalisation: formData.is_completed ? 'Terminer' : 'En cours'
      }
      if (editingOrder) {
        await fetch(`${API_URL}?id_commande=${editingOrder.id_commande}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submitData)
        })
        toast({ title: "Succès", description: "Commande mise à jour" })
      } else {
        await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submitData)
        })
        toast({ title: "Succès", description: "Commande créée" })
      }
      setIsDialogOpen(false)
      setEditingOrder(null)
      resetForm()
      loadData()
    } catch {
      toast({ title: "Erreur", description: "Impossible de sauvegarder la commande", variant: "destructive" })
    }
  }

  const handleEdit = (order) => {
    setEditingOrder(order)
    setFormData({
      customization_id: order.id_personnalisation.toString(),
      order_date: order.date_commande,
      collection_date: order.date_recuperation,
      is_completed: order.statut_personnalisation === 'Terminer'
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) return
    try {
      await fetch(`${API_URL}?id_commande=${id}`, { method: 'DELETE' })
      toast({ title: "Succès", description: "Commande supprimée" })
      loadData()
    } catch {
      toast({ title: "Erreur", description: "Impossible de supprimer la commande", variant: "destructive" })
    }
  }

  const resetForm = () => {
    setFormData({ customization_id: '', order_date: '', collection_date: '', is_completed: false })
    setEditingOrder(null)
  }

  const getStatusBadge = (order) => {
    let status = order.isLate ? 'En retard' : order.statut_personnalisation
    const variants = {
      'En cours': { icon: Clock, className: 'bg-blue-100 text-blue-800' },
      'En retard': { icon: AlertTriangle, className: 'bg-red-100 text-red-800' },
      'Terminer': { icon: CheckCircle, className: 'bg-green-100 text-green-800' },
      'recuperer': { icon: CheckCircle, className: 'bg-yellow-100 text-yellow-800' },
      'livrer': { icon: CheckCircle, className: 'bg-purple-100 text-purple-800' }
    }
    const config = variants[status] || { icon: Clock, className: 'bg-gray-100 text-gray-800' }
    const Icon = config.icon
    return <Badge className={`flex items-center gap-1 ${config.className}`}><Icon className="h-3 w-3" />{status}</Badge>
  }

  const getTodayDate = () => new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-6">
      {/* Header + Dialog */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Commandes</h1>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={loadData}><RefreshCw className="mr-2 h-4 w-4" />Mettre à jour</Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}><Plus className="mr-2 h-4 w-4" />Ajouter</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingOrder ? 'Modifier la commande' : 'Ajouter une commande'}</DialogTitle>
                <DialogDescription>Remplir les informations de la commande.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="customization_id" className="text-right">Personnalisation</Label>
                    <Select
                      value={formData.customization_id}
                      onValueChange={(value) => setFormData({ ...formData, customization_id: value })}
                    >
                      <SelectTrigger className="col-span-3 ml-5 w-[92%]">
                        <SelectValue placeholder="Choisir une personnalisation" />
                      </SelectTrigger>
                      <SelectContent>
                        {personalizations.length > 0 ? personalizations.map(p => (
                          <SelectItem key={p.id_personnalisation} value={p.id_personnalisation.toString()}>
                            {p.customer_name || "Sans client"} - {p.type_objet}
                          </SelectItem>
                        )) : <SelectItem disabled>Aucune personnalisation</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="order_date" className="text-right">Date de commande</Label>
                    <Input
                      id="order_date"
                      type="date"
                      value={formData.order_date}
                      onChange={e => setFormData({ ...formData, order_date: e.target.value })}
                      className="col-span-3"
                      max={getTodayDate()}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="collection_date" className="text-right">Date de collecte</Label>
                    <Input
                      id="collection_date"
                      type="date"
                      value={formData.collection_date}
                      onChange={e => setFormData({ ...formData, collection_date: e.target.value })}
                      className="col-span-3"
                      min={formData.order_date || getTodayDate()}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="is_completed" className="text-right">Terminé</Label>
                    <div className="col-span-3">
                      <Checkbox
                        id="is_completed"
                        checked={formData.is_completed}
                        onCheckedChange={checked => setFormData({ ...formData, is_completed: checked })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{editingOrder ? 'Mettre à jour' : 'Créer'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Recherche & Filtre */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filtrer par statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="encours">En cours</SelectItem>
            <SelectItem value="enretard">En retard</SelectItem>
            <SelectItem value="termine">Terminer</SelectItem>
            <SelectItem value="recuperer">Recuperer</SelectItem>
            <SelectItem value="livrer">Livrer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tableau */}
      <Card>
        <CardHeader><CardTitle>Toutes les commandes</CardTitle></CardHeader>
        <CardContent>
          {loading ? <div className="text-center py-4">Chargement...</div> :
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Personnalisation</TableHead>
                  <TableHead>Date commande</TableHead>
                  <TableHead>Date collecte</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Terminé</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length > 0 ? filteredOrders.map(order => (
                  <TableRow key={order.id_commande}>
                    <TableCell>{order.customer_name || '-'}</TableCell>
                    <TableCell>{order.type_objet || '-'}</TableCell>
                    <TableCell>{order.date_commande}</TableCell>
                    <TableCell>{order.date_recuperation}</TableCell>
                    <TableCell>{getStatusBadge(order)}</TableCell>
                    <TableCell>{order.statut_personnalisation === 'Terminer' ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 text-gray-400" />}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(order)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(order.id_commande)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )) :
                  <TableRow><TableCell colSpan={7} className="text-center py-4">Aucune commande</TableCell></TableRow>}
              </TableBody>
            </Table>}
        </CardContent>
      </Card>
    </div>
  )
}

export default OrdersPage
