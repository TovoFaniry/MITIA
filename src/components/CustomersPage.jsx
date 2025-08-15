import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { useToast } from '@/hooks/use-toast.js'

const API_URL = "/api/customers.php"

function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [formData, setFormData] = useState({
    id: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    email: ''
  })
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Charger les clients
  const loadCustomers = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      setCustomers(data.records || [])
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les clients",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  // Créer ou mettre à jour un client
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const method = editingCustomer ? 'PUT' : 'POST'
      const url = editingCustomer ? `${API_URL}?id_client=${editingCustomer.id_client}` : API_URL

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      await res.json()

      toast({
        title: "Succès",
        description: editingCustomer ? "Client mis à jour" : "Client créé"
      })

      setIsDialogOpen(false)
      setEditingCustomer(null)
      setFormData({ first_name: '', last_name: '', phone_number: '', email: '' })
      loadCustomers()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le client",
        variant: "destructive"
      })
    }
  }

  // Modifier un client
  const handleEdit = (customer) => {
    setEditingCustomer(customer)
    setFormData({
      first_name: customer.first_name,
      last_name: customer.last_name,
      phone_number: customer.phone_number,
      email: customer.email
    })
    setIsDialogOpen(true)
  }

  // Supprimer un client
const handleDelete = async (id_client) => {
  if (!confirm("Voulez-vous vraiment supprimer ce client ?")) return
  try {
    await fetch(`${API_URL}?id_client=${id_client}`, { method: 'DELETE' })
    toast({ title: "Succès", description: "Client supprimé" })
    loadCustomers() // recharge la liste des clients
  } catch (error) {
    toast({ title: "Erreur", description: "Impossible de supprimer le client", variant: "destructive" })
  }
}


  // Filtrer les clients selon le search
  const filteredCustomers = customers.filter(c =>
    c.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone_number.toString().includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Clients</h1>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingCustomer(null); setFormData({ first_name: '', last_name: '', phone_number: '', email: '' }) }}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un client
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? "Modifier le client" : "Ajouter un nouveau client"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="first_name" className="text-right">Prénom</Label>
                  <Input id="first_name" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="last_name" className="text-right">Nom</Label>
                  <Input id="last_name" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone_number" className="text-right">Téléphone</Label>
                  <Input id="phone_number" value={formData.phone_number} onChange={e => setFormData({...formData, phone_number: e.target.value})} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">Email</Label>
                  <Input id="email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="col-span-3" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{editingCustomer ? "Mettre à jour" : "Créer"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Rechercher des clients..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="max-w-sm" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tous les clients</CardTitle>
          <CardDescription>Gérer votre base de données clients</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <div className="text-center py-4">Chargement des clients...</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Id</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length > 0 ? filteredCustomers.map(customer => (
                  <TableRow key={customer.id_client}>
                    <TableCell>{customer.id_client}</TableCell>
                    <TableCell>{customer.last_name} {customer.first_name}</TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.phone_number}</TableCell>
                    <TableCell>{new Date(customer.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(customer)}><Edit className="h-4 w-4"/></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(customer.id_client)}><Trash2 className="h-4 w-4"/></Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">Aucun client trouvé.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CustomersPage
