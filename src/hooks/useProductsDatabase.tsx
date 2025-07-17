
import { supabase } from "@/integrations/supabase/client";
import { Product } from "@/types/product";

export const useProductsDatabase = () => {
  const saveProductsToDatabase = async (profileProducts: Product[], profileId: string) => {
    console.log('=== DATABASE SAVE PRODUCTS FLOW START ===');
    console.log('saveProductsToDatabase called with:', { profileProducts: profileProducts.map(p => ({ id: p.id, title: p.title })), profileId });
    
    // Get existing products from database
    const { data: existingProducts, error: fetchError } = await supabase
      .from('products')
      .select('id, title')
      .eq('profile_id', profileId);

    if (fetchError) {
      console.error('Error fetching existing products:', fetchError);
      throw fetchError;
    }

    console.log('Existing products from database:', existingProducts?.map(p => ({ id: p.id, title: p.title })));

    const existingProductIds = existingProducts?.map(product => product.id) || [];
    const currentProductIds = profileProducts.map((product: Product) => product.id);
    
    // Find products that need to be deleted
    const productsToDelete = existingProductIds.filter(id => !currentProductIds.includes(id));
    console.log('Products to delete from database:', productsToDelete);
    
    // Delete removed products
    if (productsToDelete.length > 0) {
      console.log('=== DELETING PRODUCTS FROM DATABASE ===');
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .in('id', productsToDelete);

      if (deleteError) {
        console.error('Error deleting products:', deleteError);
        throw deleteError;
      } else {
        console.log('Successfully deleted products from database:', productsToDelete);
      }
    }
    
    // Separate new products from existing ones
    const newProducts = profileProducts.filter((product: Product) => 
      !existingProductIds.includes(product.id)
    );
    
    const existingProductsToUpdate = profileProducts.filter((product: Product) => 
      existingProductIds.includes(product.id)
    );

    console.log('New products to insert:', newProducts.map(p => ({ id: p.id, title: p.title })));
    console.log('Existing products to update:', existingProductsToUpdate.map(p => ({ id: p.id, title: p.title })));

    // Insert new products
    if (newProducts.length > 0) {
      const productsToInsert = newProducts.map((product: Product) => ({
        id: product.id, // Include the client-generated ID
        profile_id: profileId,
        title: product.title,
        description: product.description || null,
        price: product.price || null,
        currency: product.currency || 'USD',
        image_url: product.image_url || null,
        external_link: product.external_link || null,
        is_active: product.is_active !== false
      }));

      console.log('Inserting new products:', productsToInsert);
      const { error: productsError } = await supabase
        .from('products')
        .insert(productsToInsert);

      if (productsError) {
        console.error('Error inserting products:', productsError);
        throw productsError;
      } else {
        console.log('Successfully inserted new products');
      }
    }

    // Update existing products
    for (const product of existingProductsToUpdate) {
      console.log('Updating product:', product.id);
      const { error: updateError } = await supabase
        .from('products')
        .update({
          title: product.title,
          description: product.description || null,
          price: product.price || null,
          currency: product.currency || 'USD',
          image_url: product.image_url || null,
          external_link: product.external_link || null,
          is_active: product.is_active !== false
        })
        .eq('id', product.id);

      if (updateError) {
        console.error('Error updating product:', updateError);
        throw updateError;
      } else {
        console.log('Successfully updated product:', product.id);
      }
    }

    console.log('=== DATABASE SAVE PRODUCTS FLOW END ===');
    console.log('saveProductsToDatabase completed successfully');
  };

  return {
    saveProductsToDatabase
  };
};
