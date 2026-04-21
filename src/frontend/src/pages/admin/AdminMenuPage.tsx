import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  ChevronUp,
  CreditCard,
  Loader2,
  Pencil,
  Plus,
  PlusCircle,
  Settings2,
  Tag,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddAddon,
  useAddCategory,
  useAddMenuItem,
  useDeleteAddon,
  useDeleteCategory,
  useDeleteMenuItem,
  useGetAddons,
  useGetCategories,
  useGetMenuItems,
  useGetPaymentSettings,
  useSetPaymentSettings,
  useUpdateMenuItem,
} from "../../hooks/useQueries";
import type { Category, MenuItem } from "../../types";

interface ItemForm {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  available: boolean;
}

const EMPTY_FORM: ItemForm = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  available: true,
};

function AddonDialog({
  item,
  onClose,
}: {
  item: MenuItem;
  onClose: () => void;
}) {
  const { data: allAddons = [] } = useGetAddons();
  const addAddon = useAddAddon();
  const deleteAddon = useDeleteAddon();
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const itemAddons = allAddons.filter((a) => a.menuItemId === item.id);

  const handleAdd = async () => {
    const price = Number.parseFloat(newPrice);
    if (!newName.trim() || Number.isNaN(price) || price <= 0) {
      toast.error("Please enter a valid name and price");
      return;
    }
    try {
      await addAddon.mutateAsync({
        name: newName.trim(),
        price,
        menuItemId: item.id,
      });
      setNewName("");
      setNewPrice("");
      toast.success("Add-on added");
    } catch {
      toast.error("Failed to add add-on");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    try {
      await deleteAddon.mutateAsync(id);
      toast.success(`"${name}" removed`);
    } catch {
      toast.error("Failed to delete add-on");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-ocid="addon_mgmt.dialog"
        className="rounded-2xl max-w-sm"
      >
        <DialogHeader>
          <DialogTitle className="text-base">
            Add-ons for <span className="text-primary">{item.name}</span>
          </DialogTitle>
        </DialogHeader>

        {/* Existing addons */}
        <div className="space-y-2 max-h-52 overflow-y-auto">
          {itemAddons.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4 bg-muted/40 rounded-xl">
              No add-ons yet.
            </p>
          ) : (
            itemAddons.map((addon) => (
              <div
                key={addon.id.toString()}
                className="flex items-center justify-between bg-muted rounded-xl px-3 py-2"
              >
                <div>
                  <p className="text-sm font-semibold">{addon.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ₹{addon.price.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  data-ocid="addon_mgmt.delete_button"
                  onClick={() => handleDelete(addon.id, addon.name)}
                  disabled={deleteAddon.isPending}
                  className="text-muted-foreground hover:text-destructive transition-colors p-1.5 rounded-lg hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add new addon */}
        <div className="border-t border-border pt-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Add New Add-on
          </p>
          <div className="flex gap-2">
            <Input
              data-ocid="addon_mgmt.input"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Add-on name"
              className="rounded-xl h-9 text-sm flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <Input
              data-ocid="addon_mgmt.input"
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="₹"
              className="rounded-xl h-9 text-sm w-20"
              min="0"
              step="0.01"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            data-ocid="addon_mgmt.cancel_button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Close
          </Button>
          <Button
            data-ocid="addon_mgmt.save_button"
            onClick={handleAdd}
            disabled={addAddon.isPending}
            className="rounded-xl bg-primary text-primary-foreground"
          >
            {addAddon.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <PlusCircle className="w-4 h-4 mr-1" /> Add
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentSettingsSection() {
  const { data: settings, isLoading } = useGetPaymentSettings();
  const setSettings = useSetPaymentSettings();
  const [expanded, setExpanded] = useState(false);
  const [phonepe, setPhonepe] = useState("");
  const [paytm, setPaytm] = useState("");
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setPhonepe(settings[0]);
    setPaytm(settings[1]);
    setInitialized(true);
  }

  const handleSave = async () => {
    try {
      await setSettings.mutateAsync({
        phonepe: phonepe.trim(),
        paytm: paytm.trim(),
      });
      toast.success("Payment settings saved");
    } catch {
      toast.error("Failed to save payment settings");
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border mt-8">
      <button
        type="button"
        data-ocid="payment_settings.toggle"
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/50 rounded-2xl transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">Payment Settings</p>
            <p className="text-xs text-muted-foreground">
              Configure UPI IDs for PhonePe &amp; Paytm
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="px-5 pb-5"
        >
          <Separator className="mb-4" />
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-xs font-bold">
                    P
                  </span>
                  PhonePe UPI ID
                </Label>
                <Input
                  data-ocid="payment_settings.input"
                  value={phonepe}
                  onChange={(e) => setPhonepe(e.target.value)}
                  placeholder="e.g. yourname@ybl"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                    P
                  </span>
                  Paytm UPI ID
                </Label>
                <Input
                  data-ocid="payment_settings.input"
                  value={paytm}
                  onChange={(e) => setPaytm(e.target.value)}
                  placeholder="e.g. yourname@paytm"
                  className="rounded-xl"
                />
              </div>
              <Button
                data-ocid="payment_settings.save_button"
                onClick={handleSave}
                disabled={setSettings.isPending}
                className="w-full rounded-xl bg-primary text-primary-foreground font-semibold"
              >
                {setSettings.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Save Payment Settings
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default function AdminMenuPage() {
  const { data: categories = [], isLoading: catLoading } = useGetCategories();
  const { data: menuItems = [], isLoading: itemsLoading } = useGetMenuItems();
  const { data: allAddons = [] } = useGetAddons();

  const addMenuItem = useAddMenuItem();
  const updateMenuItem = useUpdateMenuItem();
  const deleteMenuItem = useDeleteMenuItem();
  const addCategory = useAddCategory();
  const deleteCategory = useDeleteCategory();

  const [itemDialog, setItemDialog] = useState<{
    open: boolean;
    editing: MenuItem | null;
  }>({
    open: false,
    editing: null,
  });
  const [itemForm, setItemForm] = useState<ItemForm>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "item" | "category";
    id: bigint;
    name: string;
  } | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("all");
  const [addonDialogItem, setAddonDialogItem] = useState<MenuItem | null>(null);

  const openAdd = () => {
    setItemForm(EMPTY_FORM);
    setItemDialog({ open: true, editing: null });
  };

  const openEdit = (item: MenuItem) => {
    setItemForm({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      categoryId: item.categoryId.toString(),
      available: item.available,
    });
    setItemDialog({ open: true, editing: item });
  };

  const handleSaveItem = async () => {
    const price = Number.parseFloat(itemForm.price);
    if (!itemForm.name.trim() || Number.isNaN(price) || !itemForm.categoryId) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      if (itemDialog.editing) {
        await updateMenuItem.mutateAsync({
          id: itemDialog.editing.id,
          name: itemForm.name.trim(),
          description: itemForm.description.trim(),
          price,
          categoryId: BigInt(itemForm.categoryId),
          available: itemForm.available,
        });
        toast.success("Item updated");
      } else {
        await addMenuItem.mutateAsync({
          name: itemForm.name.trim(),
          description: itemForm.description.trim(),
          price,
          categoryId: BigInt(itemForm.categoryId),
          available: itemForm.available,
        });
        toast.success("Item added");
      }
      setItemDialog({ open: false, editing: null });
    } catch {
      toast.error("Failed to save item");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "item") {
        await deleteMenuItem.mutateAsync(deleteTarget.id);
        toast.success("Item deleted");
      } else {
        await deleteCategory.mutateAsync(deleteTarget.id);
        toast.success("Category deleted");
      }
    } catch {
      toast.error("Failed to delete");
    }
    setDeleteTarget(null);
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      await addCategory.mutateAsync(newCatName.trim());
      setNewCatName("");
      setAddingCat(false);
      toast.success("Category added");
    } catch {
      toast.error("Failed to add category");
    }
  };

  const filteredItems =
    filterCat === "all"
      ? menuItems
      : menuItems.filter((i) => i.categoryId.toString() === filterCat);

  const getCatName = (id: bigint) =>
    categories.find((c) => c.id === id)?.name ?? "Uncategorised";
  const isPending = addMenuItem.isPending || updateMenuItem.isPending;

  const getAddonCount = (itemId: bigint) =>
    allAddons.filter((a) => a.menuItemId === itemId).length;

  return (
    <div className="p-4 md:p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Menu Management
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {menuItems.length} items across {categories.length} categories
          </p>
        </div>
        <Button
          data-ocid="menu_mgmt.primary_button"
          onClick={openAdd}
          className="bg-primary text-primary-foreground rounded-xl font-semibold"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Item
        </Button>
      </div>

      {/* Categories Section */}
      <section className="bg-card rounded-2xl border border-border p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
              <Tag className="w-4 h-4 text-secondary" />
            </div>
            Categories
            {categories.length > 0 && (
              <span className="text-xs font-normal text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                {categories.length}
              </span>
            )}
          </h2>
          <Button
            data-ocid="menu_mgmt.secondary_button"
            size="sm"
            variant="outline"
            onClick={() => setAddingCat(true)}
            className="rounded-xl text-xs"
          >
            <Plus className="w-3 h-3 mr-1" /> Add Category
          </Button>
        </div>

        {addingCat && (
          <div className="flex gap-2 mb-4">
            <Input
              data-ocid="menu_mgmt.input"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category name"
              className="rounded-xl h-9 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddCategory();
              }}
              autoFocus
            />
            <Button
              size="sm"
              onClick={handleAddCategory}
              disabled={addCategory.isPending}
              className="rounded-xl bg-primary text-primary-foreground"
            >
              {addCategory.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save"
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setAddingCat(false);
                setNewCatName("");
              }}
              className="rounded-xl"
            >
              Cancel
            </Button>
          </div>
        )}

        {catLoading ? (
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-3 bg-muted/40 rounded-xl">
            No categories yet. Add your first category.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div
                key={cat.id.toString()}
                data-ocid="menu_mgmt.panel"
                className="flex items-center gap-1.5 bg-muted rounded-xl px-3 py-1.5 group"
              >
                <span className="text-sm font-semibold">{cat.name}</span>
                <button
                  type="button"
                  data-ocid="menu_mgmt.delete_button"
                  onClick={() =>
                    setDeleteTarget({
                      type: "category",
                      id: cat.id,
                      name: cat.name,
                    })
                  }
                  className="text-muted-foreground/60 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Menu Items Section */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="font-bold text-base text-foreground">Menu Items</h2>
          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger
              data-ocid="menu_mgmt.select"
              className="w-44 rounded-xl h-8 text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id.toString()} value={c.id.toString()}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground ml-auto">
            {filteredItems.length} items
          </span>
        </div>

        {itemsLoading ? (
          <div data-ocid="menu_mgmt.loading_state" className="space-y-2.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            data-ocid="menu_mgmt.empty_state"
            className="text-center py-16 bg-card rounded-2xl border border-border text-muted-foreground"
          >
            <p className="font-medium">No items found.</p>
            <p className="text-sm mt-1">Add your first menu item!</p>
          </div>
        ) : (
          <div className="space-y-2" data-ocid="menu_mgmt.list">
            {filteredItems.map((item, idx) => {
              const addonCount = getAddonCount(item.id);
              return (
                <motion.div
                  key={item.id.toString()}
                  data-ocid={`menu_mgmt.item.${idx + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-card rounded-2xl border border-border p-3.5 flex items-center gap-3 hover:border-border/80 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground">
                        {item.name}
                      </p>
                      {!item.available && (
                        <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md font-medium">
                          Unavailable
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="text-secondary font-medium">
                        {getCatName(item.categoryId)}
                      </span>
                      {" · "}
                      <span className="font-semibold text-foreground">
                        ₹{item.price.toFixed(2)}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    {/* Addons button */}
                    <button
                      type="button"
                      data-ocid={`menu_mgmt.button.${idx + 1}`}
                      onClick={() => setAddonDialogItem(item)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary/10 hover:bg-secondary/20 transition-colors"
                      title="Manage add-ons"
                    >
                      <Settings2 className="w-3.5 h-3.5 text-secondary" />
                      {addonCount > 0 ? (
                        <Badge
                          variant="secondary"
                          className="text-xs px-1.5 py-0 h-5"
                        >
                          {addonCount}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground hidden sm:inline">
                          Add-ons
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      data-ocid={`menu_mgmt.edit_button.${idx + 1}`}
                      onClick={() => openEdit(item)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-accent transition-colors"
                      title="Edit item"
                    >
                      <Pencil className="w-4 h-4 text-muted-foreground" />
                    </button>

                    <button
                      type="button"
                      data-ocid={`menu_mgmt.delete_button.${idx + 1}`}
                      onClick={() =>
                        setDeleteTarget({
                          type: "item",
                          id: item.id,
                          name: item.name,
                        })
                      }
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-destructive/10 transition-colors"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment Settings */}
      <PaymentSettingsSection />

      {/* Add/Edit Item Dialog */}
      <Dialog
        open={itemDialog.open}
        onOpenChange={(open) => setItemDialog({ open, editing: null })}
      >
        <DialogContent
          data-ocid="menu_mgmt.dialog"
          className="rounded-2xl max-w-md"
        >
          <DialogHeader>
            <DialogTitle>
              {itemDialog.editing
                ? `Edit: ${itemDialog.editing.name}`
                : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Name *</Label>
              <Input
                data-ocid="menu_mgmt.input"
                value={itemForm.name}
                onChange={(e) =>
                  setItemForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Paneer Tikka"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Description</Label>
              <Textarea
                data-ocid="menu_mgmt.textarea"
                value={itemForm.description}
                onChange={(e) =>
                  setItemForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Brief description of the dish"
                className="rounded-xl resize-none h-20"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Price (₹) *</Label>
                <Input
                  data-ocid="menu_mgmt.input"
                  type="number"
                  value={itemForm.price}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, price: e.target.value }))
                  }
                  placeholder="0.00"
                  className="rounded-xl"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Category *</Label>
                <Select
                  value={itemForm.categoryId}
                  onValueChange={(v) =>
                    setItemForm((f) => ({ ...f, categoryId: v }))
                  }
                >
                  <SelectTrigger
                    data-ocid="menu_mgmt.select"
                    className="rounded-xl"
                  >
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id.toString()} value={c.id.toString()}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-muted/40 rounded-xl px-3 py-2.5">
              <Switch
                data-ocid="menu_mgmt.switch"
                checked={itemForm.available}
                onCheckedChange={(v) =>
                  setItemForm((f) => ({ ...f, available: v }))
                }
              />
              <div>
                <Label className="text-sm font-semibold">
                  Available for ordering
                </Label>
                <p className="text-xs text-muted-foreground">
                  Customers can add this item to their cart
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="menu_mgmt.cancel_button"
              variant="outline"
              onClick={() => setItemDialog({ open: false, editing: null })}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-ocid="menu_mgmt.save_button"
              onClick={handleSaveItem}
              disabled={isPending}
              className="rounded-xl bg-primary text-primary-foreground"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : itemDialog.editing ? (
                "Update Item"
              ) : (
                "Add Item"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent
          data-ocid="menu_mgmt.dialog"
          className="rounded-2xl"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="menu_mgmt.cancel_button"
              className="rounded-xl"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="menu_mgmt.confirm_button"
              onClick={handleDeleteConfirm}
              className="rounded-xl bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Addon Management Dialog */}
      {addonDialogItem && (
        <AddonDialog
          item={addonDialogItem}
          onClose={() => setAddonDialogItem(null)}
        />
      )}
    </div>
  );
}
