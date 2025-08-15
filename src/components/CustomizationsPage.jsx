import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { useToast } from '@/hooks/use-toast.js'

const API_URL = "/api/customizations.php"

function CustomizationsPage() {
  const [customizations, setCustomizations] = useState([])
  const [clients, setClients] = useState([])
  const [typesObjet, setTypesObjet] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({
    id_client: '',
    type_objet: '',
    taille: '',
    longueur: '',
    largeur: ''
  })
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const loadCustomizations = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      setCustomizations(data.records || [])
      setClients(data.clients || [])
      setTypesObjet(data.types_objet || [])
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les personnalisations", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadCustomizations() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const method = editingItem ? 'PUT' : 'POST'
      const url = editingItem ? `${API_URL}?id_personnalisation=${editingItem.id_personnalisation}` : API_URL

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      toast({ title: "Succès", description: editingItem ? "Personnalisation mise à jour" : "Personnalisation créée" })
      setIsDialogOpen(false)
      setEditingItem(null)
      setFormData({ id_client: '', type_objet: '', taille: '', longueur: '', largeur: '' })
      loadCustomizations()
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de sauvegarder la personnalisation", variant: "destructive" })
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setFormData({
      id_client: item.id_client,
      type_objet: item.type_objet,
      taille: item.taille,
      longueur: item.longueur,
      largeur: item.largeur
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id) => {
    if (!confirm("Voulez-vous vraiment supprimer cette personnalisation ?")) return
    try {
      await fetch(`${API_URL}?id_personnalisation=${id}`, { method: 'DELETE' })
      toast({ title: "Succès", description: "Personnalisation supprimée" })
      loadCustomizations()
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de supprimer", variant: "destructive" })
    }
  }

  const filtered = customizations.filter(c =>
    c.type_objet.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.taille?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id_client.toString().includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Personnalisations</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingItem(null); setFormData({ id_client: '', type_objet: '', taille: '', longueur: '', largeur: '' }) }}>
              <Plus className="mr-2 h-4 w-4"/> Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Modifier" : "Ajouter"} la personnalisation</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">

                {/* Select Client */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="id_client" className="text-right">Client</Label>
                  <select
                    id="id_client"
                    value={formData.id_client}
                    onChange={e=>setFormData({...formData, id_client:e.target.value})}
                    className="col-span-3 border rounded px-2 py-1"
                    required
                  >
                    <option value="">-- Choisir un client --</option>
                    {clients.map(c => (
                      <option key={c.id_client} value={c.id_client}>
                        {c.nom} {c.prenom}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Type Objet */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type_objet" className="text-right">Type Objet</Label>
                  <select
                    id="type_objet"
                    value={formData.type_objet}
                    onChange={e=>setFormData({...formData, type_objet:e.target.value})}
                    className="col-span-3 border rounded px-2 py-1"
                    required
                  >
                    <option value="">-- Choisir un type --</option>
                    {typesObjet.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Taille */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="taille" className="text-right">Taille</Label>
                  <Input id="taille" value={formData.taille} onChange={e=>setFormData({...formData, taille:e.target.value})} className="col-span-3"/>
                </div>

                {/* Longueur */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="longueur" className="text-right">Longueur</Label>
                  <Input id="longueur" value={formData.longueur} onChange={e=>setFormData({...formData, longueur:e.target.value})} className="col-span-3"/>
                </div>

                {/* Largeur */}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="largeur" className="text-right">Largeur</Label>
                  <Input id="largeur" value={formData.largeur} onChange={e=>setFormData({...formData, largeur:e.target.value})} className="col-span-3"/>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{editingItem ? "Mettre à jour" : "Créer"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Barre de recherche */}
      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground"/>
        <Input placeholder="Rechercher..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="max-w-sm"/>
      </div>

      {/* Tableau */}
      <Card>
        <CardHeader>
          <CardTitle>Toutes les personnalisations</CardTitle>
          <CardDescription>Gérer les personnalisations des clients</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <div className="text-center py-4">Chargement...</div> :
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Type Objet</TableHead>
                  <TableHead>Taille</TableHead>
                  <TableHead>Longueur</TableHead>
                  <TableHead>Largeur</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length > 0 ? filtered.map(item=>(
                  <TableRow key={item.id_personnalisation}>
                    <TableCell>{item.id_client}</TableCell>
                    <TableCell>{item.type_objet}</TableCell>
                    <TableCell>{item.taille}</TableCell>
                    <TableCell>{item.longueur}</TableCell>
                    <TableCell>{item.largeur}</TableCell>
                    <TableCell className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={()=>handleEdit(item)}><Edit className="h-4 w-4"/></Button>
                      <Button variant="outline" size="sm" onClick={()=>handleDelete(item.id_personnalisation)}><Trash2 className="h-4 w-4"/></Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">Aucune personnalisation trouvée.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          }
        </CardContent>
      </Card>
    </div>
  )
}

export default CustomizationsPage
